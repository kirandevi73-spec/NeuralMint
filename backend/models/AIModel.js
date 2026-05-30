const mongoose = require("mongoose");

const aiModelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    enum: [
      "Fraud Detection",
      "Cybersecurity",
      "Chatbot",
      "Healthcare",
      "Dark Web Monitoring",
      "Marketing",
      "Natural Language Processing",
      "Computer Vision",
      "Audio Synthesis",
      "Predictive Analytics"
    ],
    required: true
  },
  description: { type: String, required: true },
  priceETH: { type: Number, required: true },
  ipfsHash: { type: String, default: "" },
  ipfsGatewayUrl: { type: String, default: "" },
  fileName: { type: String, default: "" },
  fileSize: { type: Number, default: 0 },
  encryptedMetadata: {
    iv: { type: String, default: "" },
    data: { type: String, default: "" }
  },
  ownerWallet: { type: String, required: true, lowercase: true },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  s3Key: { type: String, default: "" },
  storageType: {
    type: String,
    enum: ["ipfs", "s3", "both"],
    default: "ipfs"
  },
  onChainId: { type: Number, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AIModel", aiModelSchema);
