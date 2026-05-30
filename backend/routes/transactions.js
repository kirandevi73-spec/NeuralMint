const express = require("express");
const Transaction = require("../models/Transaction");
const AIModel = require("../models/AIModel");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// POST /api/transactions — record transaction
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { buyerWallet, modelId, amountETH, txHash } = req.body;
    if (!buyerWallet || buyerWallet.toLowerCase() !== req.user.walletAddress.toLowerCase()) {
      return res.status(403).json({ error: "buyerWallet must match authenticated wallet" });
    }
    if (!modelId || !amountETH || !txHash) {
      return res.status(400).json({ error: "modelId, amountETH, and txHash are required" });
    }
    if (!/^0x([A-Fa-f0-9]{64})$/.test(txHash)) {
      return res.status(400).json({ error: "A valid blockchain transaction hash is required" });
    }
    const model = await AIModel.findById(modelId);
    if (!model) return res.status(404).json({ error: "Model not found" });

    const tx = await Transaction.create({ buyerWallet, modelId, amountETH, txHash });
    res.status(201).json(tx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions — fetch by wallet
router.get("/", authMiddleware, async (req, res) => {
  try {
    const txs = await Transaction.find({ buyerWallet: req.user.walletAddress })
      .populate("modelId")
      .sort({ timestamp: -1 });
    res.json(txs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
