const express = require("express");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const AIModel = require("../models/AIModel");

const router = express.Router();

function shortWallet(wallet = "") {
  if (!wallet || wallet.length <= 12) return wallet;
  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
}

function modelVisuals(index) {
  const styles = [
    { icon: "psychology", iconColor: "text-primary", borderColor: "border-primary/20", bgColor: "bg-primary/10" },
    { icon: "security", iconColor: "text-secondary-container", borderColor: "border-secondary-container/20", bgColor: "bg-secondary-container/10" },
    { icon: "storage", iconColor: "text-tertiary", borderColor: "border-tertiary/20", bgColor: "bg-tertiary/10" }
  ];
  return styles[index % styles.length];
}

// GET /api/admin/stats
router.get("/stats", authMiddleware, adminMiddleware, async (_req, res) => {
  try {
    const [models, transactions, users] = await Promise.all([
      AIModel.find().sort({ createdAt: -1 }).limit(8),
      Transaction.find().populate("modelId").sort({ timestamp: -1 }).limit(8),
      User.find().sort({ joinedAt: -1 }).limit(8)
    ]);

    res.json({
      models: models.map((model, index) => ({
        id: model._id,
        name: model.name,
        tier: model.category,
        status: model.ipfsHash ? "IPFS pinned" : model.storageType === "s3" ? "S3 stored" : "Draft",
        staked: `${model.priceETH} ETH`,
        ...modelVisuals(index)
      })),
      transactions: transactions.map((tx) => ({
        hash: tx.txHash,
        type: tx.modelId?.name || "AI model purchase",
        value: `${tx.amountETH} ETH`,
        positive: true
      })),
      wallets: users.map((user, index) => ({
        addr: shortWallet(user.walletAddress),
        role: user.role,
        grad: index % 2 === 0 ? "from-primary to-secondary-container" : "from-tertiary to-primary"
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/transactions
router.get("/transactions", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const txs = await Transaction.find().populate("modelId").sort({ timestamp: -1 });
    res.json(txs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/users
router.get("/users", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().sort({ joinedAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function removeModel(req, res) {
  try {
    const model = await AIModel.findByIdAndDelete(req.params.modelId);
    if (!model) return res.status(404).json({ error: "Model not found" });
    res.json({ message: "Model removed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/admin/models/:modelId
router.delete("/models/:modelId", authMiddleware, adminMiddleware, removeModel);

// DELETE /api/admin/remove/:modelId
router.delete("/remove/:modelId", authMiddleware, adminMiddleware, removeModel);

module.exports = router;
