const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema({
  item_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Item",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
});

const OrderSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false, 
  },
  guestId: {
    type: String,
    required: false,
  },
  cart_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cart",
    required: true,
  },
  order_date: {
    type: Date,
    required: true,
    default: Date.now, 
  },
  total_price: {
    type: Number,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  street: {
    type: String,
    required: true,
  },
  payment: {
    type: String,
    enum: ["visa"], 
    required: true,
  },
  delivery_way: {
    type: String,
    enum: ["pickup", "delivery"], 
    required: true,
  },
  last_visa_number: {
    type: String, 
    required: true,
  },
  items:{
    type: [OrderItemSchema],
    required: true,
  }
    
});

module.exports = mongoose.model("Order", OrderSchema);
