const express = require("express");
const jwt = require("jsonwebtoken");
const { ethers } = require("ethers");
const User = require("../models/User");

const router = express.Router();

// POST /api/auth/wallet — Verify signature and issue JWT
router.post("/wallet", async (req, res) => {
  try {
    const { walletAddress, signature, nonce } = req.body;
    if (!walletAddress || !signature || !nonce) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const message = `Sign this message to authenticate with NeuralMint: ${nonce}`;
    const recoveredAddress = ethers.verifyMessage(message, signature);

    if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(401).json({ error: "Signature verification failed" });
    }

    let user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
    if (!user) {
      user = await User.create({ walletAddress: walletAddress.toLowerCase() });
    }

    // Update nonce after successful auth
    user.nonce = Math.floor(Math.random() * 1000000).toString();
    await user.save();

    const token = jwt.sign(
      { walletAddress: user.walletAddress, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000
    });

    res.json({ token, user: { walletAddress: user.walletAddress, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/register — Register new user
router.post("/register", async (req, res) => {
  try {
    const { walletAddress } = req.body;
    let user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
    if (user) return res.json({ user, message: "User already registered" });

    user = await User.create({ walletAddress: walletAddress.toLowerCase() });
    res.status(201).json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/nonce/:walletAddress
router.get("/nonce/:walletAddress", async (req, res) => {
  try {
    let user = await User.findOne({ walletAddress: req.params.walletAddress.toLowerCase() });
    if (!user) {
      user = await User.create({ walletAddress: req.params.walletAddress.toLowerCase() });
    }
    res.json({ nonce: user.nonce });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
