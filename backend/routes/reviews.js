const express = require("express");
const Review = require("../models/Review");
const AIModel = require("../models/AIModel");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// POST /api/reviews — submit review
async function createReview(req, res) {
  try {
    const modelId = req.params.modelId || req.body.modelId;
    const { rating, comment } = req.body;
    if (!modelId) return res.status(400).json({ error: "modelId is required" });
    if (rating < 1 || rating > 5) return res.status(400).json({ error: "Rating must be 1-5" });

    const review = await Review.create({
      modelId,
      reviewerWallet: req.user.walletAddress,
      rating,
      comment
    });

    // Recalculate average rating
    const reviews = await Review.find({ modelId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await AIModel.findByIdAndUpdate(modelId, {
      rating: Math.round(avgRating * 10) / 10,
      totalReviews: reviews.length
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

router.post("/", authMiddleware, createReview);
router.post("/:modelId", authMiddleware, createReview);

// GET /api/reviews/:modelId
router.get("/:modelId", async (req, res) => {
  try {
    const reviews = await Review.find({ modelId: req.params.modelId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
