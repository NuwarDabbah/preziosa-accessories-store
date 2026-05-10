const express = require("express");
const Review = require("../models/ReviewsSchema");
const router = express.Router();

// כל הביקורות
router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find().lean();

    const formatted = reviews.map((r) => ({
      id: r._id.toString(),
      userName: r.userName || "Unknown",
      rating: r.rate,
      comment: r.comment,
    }));

    res.json(formatted);
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    res.status(500).json({ message: "Error fetching reviews" });
  }
});

// ⭐ יצירת ביקורת חדשה
router.post("/", async (req, res) => {
  try {
    const { userName, rate, comment } = req.body;

    if (!userName || !rate || !comment) {
      return res
        .status(400)
        .json({ message: "userName, rate and comment are required" });
    }

    const newReview = new Review({
      userName,
      rate,
      comment,
    });

    await newReview.save();

    res.status(201).json({
      id: newReview._id.toString(),
      userName: newReview.userName,
      rating: newReview.rate,
      comment: newReview.comment,
    });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    res.status(500).json({ message: "Error creating review" });
  }
});

module.exports = router;
