const mongoose = require("mongoose");

const ReviewsSchema = new mongoose.Schema(
  {
    userName: { type: String, required: true },   // שינינו!
    rate: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", ReviewsSchema);