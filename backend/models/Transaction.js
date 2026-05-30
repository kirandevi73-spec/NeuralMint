const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  buyerWallet: { type: String, required: true, lowercase: true },
  modelId: { type: mongoose.Schema.Types.ObjectId, ref: "AIModel", required: true },
  amountETH: { type: Number, required: true },
  txHash: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Transaction", transactionSchema);
