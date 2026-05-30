const express = require("express");
const AIModel = require("../models/AIModel");
const { authMiddleware } = require("../middleware/auth");
const { encrypt } = require("../utils/encryption");

const router = express.Router();

// GET /api/models — return all models
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};
    if (category && category !== "All") query.category = category;
    if (search) query.name = { $regex: search, $options: "i" };
    const models = await AIModel.find(query).sort({ createdAt: -1 });
    res.json(models);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/models/:id — return single model
router.get("/:id", async (req, res) => {
  try {
    const model = await AIModel.findById(req.params.id);
    if (!model) return res.status(404).json({ error: "Model not found" });
    res.json(model);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/models/register — register new model
router.post("/register", authMiddleware, async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      priceETH,
      ipfsHash,
      ipfsGatewayUrl,
      fileName,
      fileSize,
      ownerWallet,
      s3Key,
      storageType,
      onChainId
    } = req.body;

    if (!name || !category || !description || !priceETH) {
      return res.status(400).json({ error: "Name, category, description, and priceETH are required" });
    }
    if (!ipfsHash) {
      return res.status(400).json({ error: "ipfsHash is required for production model registration" });
    }
    if (!Number.isInteger(Number(onChainId)) || Number(onChainId) <= 0) {
      return res.status(400).json({ error: "A valid onChainId is required for production model registration" });
    }
    if (ownerWallet && ownerWallet.toLowerCase() !== req.user.walletAddress.toLowerCase()) {
      return res.status(403).json({ error: "ownerWallet must match authenticated wallet" });
    }

    const encryptedMetadata = encrypt(JSON.stringify({
      description,
      ipfsHash,
      ipfsGatewayUrl,
      fileName,
      fileSize,
      s3Key,
      storageType
    }));

    const model = await AIModel.create({
      name,
      category,
      description,
      priceETH,
      ipfsHash,
      ipfsGatewayUrl,
      fileName,
      fileSize,
      s3Key,
      storageType,
      encryptedMetadata,
      onChainId,
      ownerWallet: ownerWallet || req.user.walletAddress
    });
    res.status(201).json(model);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
