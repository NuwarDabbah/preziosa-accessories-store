// routes/orders.js
const express = require("express");
const jwt = require("jsonwebtoken");
const Cart = require("../models/CartSchema");
const Order = require("../models/OrderSchema");

const router = express.Router();

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.user = decoded.user;
  } catch (err) {
    console.error("optionalAuth error:", err.message);
  }

  next();
}

router.use(optionalAuth);

/**
 * نفس منطق carts: إمّا user أو guest
 */
function getOwnerFromRequest(req) {
  if (req.user && req.user.id) {
    return {
      type: "user",
      ownerId: req.user.id,
      filter: { user: req.user.id },
    };
  }

  const guestId = req.body?.guestId || req.query?.guestId;
  if (guestId) {
    return {
      type: "guest",
      ownerId: guestId,
      filter: { guestId },
    };
  }

  return null;
}

/**
 * POST /api/orders
 * إنشاء طلب جديد من الكارت (user أو guest)
 */
router.post("/", async (req, res) => {
  try {
    const { city, street, payment, delivery_way, cardNumber } = req.body;

    if (!city || !street || !payment || !delivery_way || !cardNumber) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields (city, street, payment, delivery_way, cardNumber)",
      });
    }

    if (payment !== "visa") {
      return res.status(400).json({
        success: false,
        message: "Unsupported payment method. Only 'visa' is allowed.",
      });
    }

    const owner = getOwnerFromRequest(req);
    if (!owner) {
      return res.status(400).json({
        success: false,
        message: "No user or guestId provided for order",
      });
    }
    const { type, filter, ownerId } = owner;

    let cart = await Cart.findOne(filter).populate(
      "items.item",
      "itemCode price coverImage amount"
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty or not found",
      });
    }

    const orderItems = cart.items.map((cartItem) => ({
      item_id: cartItem.item._id,
      quantity: cartItem.quantity,
    }));

    let totalPrice = cart.totalAmount;
    if (!totalPrice || totalPrice <= 0) {
      totalPrice = cart.items.reduce(
        (sum, it) => sum + it.quantity * it.price,
        0
      );
    }

    const cardStr = String(cardNumber);
    if (cardStr.length < 4) {
      return res.status(400).json({
        success: false,
        message: "Card number must be at least 4 digits",
      });
    }
    const last4 = cardStr.slice(-4);

    const newOrder = new Order({
      user_id: type === "user" ? ownerId : undefined,
      guestId: type === "guest" ? ownerId : undefined,
      cart_id: cart._id,
      total_price: totalPrice,
      city,
      street,
      payment,
      delivery_way,
      last_visa_number: last4,
      items: orderItems,
    });

    await newOrder.save();

    // بعد الطلب نفرغ/نمسح الكارت
    await Cart.deleteOne({ _id: cart._id });

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return res.status(500).json({
      success: false,
      message: "Error creating order",
      error: error.message,
    });
  }
});

/**
 * GET /api/orders/my  (لليوزر المسجّل فقط)
 */
router.get("/my", async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to get user orders",
      });
    }

    const userId = req.user.id;

    const orders = await Order.find({ user_id: userId })
      .sort({ order_date: -1 })
      .populate("items.item_id", "itemCode price coverImage");

    return res.status(200).json({
      success: true,
      message: "User orders fetched successfully",
      orders,
    });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching user orders",
      error: error.message,
    });
  }
});

/**
 * GET /api/orders/guest?guestId=...
 */
router.get("/guest", async (req, res) => {
  try {
    const { guestId } = req.query;

    if (!guestId) {
      return res.status(400).json({
        success: false,
        message: "guestId is required",
      });
    }

    const orders = await Order.find({ guestId })
      .sort({ order_date: -1 })
      .populate("items.item_id", "itemCode price coverImage");

    return res.status(200).json({
      success: true,
      message: "Guest orders fetched successfully",
      orders,
    });
  } catch (error) {
    console.error("Error fetching guest orders:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching guest orders",
      error: error.message,
    });
  }
});

module.exports = router;
