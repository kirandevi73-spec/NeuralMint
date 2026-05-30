const express = require("express");
const multer = require("multer");
const pinataSDK = require("@pinata/sdk");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { authMiddleware } = require("../middleware/auth");
const { logEvent } = require("../utils/cloudwatch");

const router = express.Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: os.tmpdir(),
    filename: (_req, file, cb) => {
      const safeName = file.originalname.replace(/[^\w.\-]+/g, "_");
      cb(null, `${Date.now()}-${safeName}`);
    }
  }),
  limits: {
    fileSize: Number(process.env.MAX_MODEL_UPLOAD_BYTES || 5 * 1024 * 1024 * 1024)
  }
});

function hasPinataConfig() {
  return Boolean(process.env.PINATA_API_KEY && process.env.PINATA_SECRET_KEY);
}

function hasS3Config() {
  return Boolean(process.env.S3_BUCKET_NAME && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);
}

function buildS3Client() {
  return new S3Client({
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
  });
}

function getStorageType(ipfsHash, s3Key) {
  if (ipfsHash && s3Key) return "both";
  if (s3Key) return "s3";
  return "ipfs";
}

router.post("/model", authMiddleware, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Model file is required" });
  if (!hasPinataConfig() && !hasS3Config()) {
    return res.status(503).json({
      error: "No decentralized storage provider configured",
      required: ["PINATA_API_KEY/PINATA_SECRET_KEY", "or AWS S3 credentials"]
    });
  }

  const ownerWallet = req.user.walletAddress;
  const safeName = req.file.originalname.replace(/[^\w.\-]+/g, "_");
  const uploadedAt = Date.now();
  const s3Key = `models/${ownerWallet}/${uploadedAt}-${safeName}`;

  let ipfsHash = "";
  let ipfsGatewayUrl = "";
  let storedS3Key = "";

  try {
    if (hasPinataConfig()) {
      const pinata = new pinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_SECRET_KEY);
      const stream = fs.createReadStream(req.file.path);
      stream.path = safeName;

      const pin = await pinata.pinFileToIPFS(stream, {
        pinataMetadata: {
          name: safeName,
          keyvalues: {
            ownerWallet,
            originalName: req.file.originalname,
            contentType: req.file.mimetype || "application/octet-stream"
          }
        },
        pinataOptions: { cidVersion: 1 }
      });

      ipfsHash = pin.IpfsHash;
      ipfsGatewayUrl = `${process.env.IPFS_GATEWAY_URL || "https://gateway.pinata.cloud/ipfs"}/${ipfsHash}`;
    }

    if (hasS3Config()) {
      const s3 = buildS3Client();
      await s3.send(new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: s3Key,
        Body: fs.createReadStream(req.file.path),
        ContentType: req.file.mimetype || "application/octet-stream",
        Metadata: {
          ownerWallet,
          originalName: req.file.originalname
        }
      }));
      storedS3Key = s3Key;
    }

    await logEvent(`Model file stored: ${safeName} (${req.file.size} bytes) by ${ownerWallet}`);

    res.status(201).json({
      ipfsHash,
      ipfsGatewayUrl,
      s3Key: storedS3Key,
      storageType: getStorageType(ipfsHash, storedS3Key),
      fileName: req.file.originalname,
      size: req.file.size
    });
  } catch (err) {
    await logEvent(`Model storage failed for ${safeName}: ${err.message}`, "ERROR");
    res.status(500).json({ error: "Storage upload failed", details: err.message });
  } finally {
    if (req.file?.path && req.file.path.startsWith(os.tmpdir())) {
      fs.promises.unlink(path.resolve(req.file.path)).catch(() => {});
    }
  }
});

module.exports = router;
