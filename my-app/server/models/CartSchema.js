const mongoose = require("mongoose");

// פריט אחד בעגלה
const CartItemSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Item",
    required: true, // התייחסות למודל של פריט
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity must be at least 1"], // כמות מינימלית
    default: 1,
  },
  price: {
    type: Number,
    required: true,
    min: [0, "Price must be a positive number"], // המחיר חייב להיות חיובי
  },
});

// סכימה של עגלה
const cartSchema = new mongoose.Schema(
  {
    // משתמש מחובר (לא חובה, כי יכול להיות אורח)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // 👈 שיניתי ל־false
    },
    // אורח – מזהה שנשמר ב־localStorage בצד לקוח
    guestId: {
      type: String,
      required: false, // 👈 זה מה שיאפשר cart לאורח
    },
    items: [CartItemSchema],
    totalAmount: {
      type: Number,
      default: 0,
    },
    totalItems: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// 👈 זה החלק שהיה חסר לך
module.exports = mongoose.model("Cart", cartSchema);
