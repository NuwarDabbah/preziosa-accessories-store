// routes/carts.js
const express = require("express");
const jwt = require("jsonwebtoken");
const Cart = require("../models/CartSchema");
const Item = require("../models/ItemSchema");
const router = express.Router();
exports.router = router;

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.user = decoded.user; // نفس الشكل اللي عندك في login
  } catch (err) {
    console.error("optionalAuth error:", err.message);
  }

  next();
}

router.use(optionalAuth);





function updateCartTotals(cart) {
  cart.totalItems = cart.items.reduce((sum, it) => sum + it.quantity, 0);
  cart.totalAmount = cart.items.reduce(
    (sum, it) => sum + it.quantity * it.price,
    0
  );
}


function getOwnerFromRequest(req) {
  if (req.user && req.user.id) {
    return {
      type: "user",
      ownerId: req.user.id,
      filter: { user: req.user.id },
    };
  }

  const guestId = req.query.guestId || req.body?.guestId;
  if (guestId) {
    
    return {
      type: "guest",
      ownerId: guestId,
      filter: { guestId },
    };
  }

  return null;
}

router.get("/", async (req, res) => {
  try {
    const owner = getOwnerFromRequest(req);
    if (!owner) {
      return res.status(400).json({
        success: false,
        message: "No user or guestId provided",
      });
    }

    const { type, filter, ownerId } = owner;

    let cart = await Cart.findOne(filter).populate(
      "items.item",
      "itemCode price coverImage amount"
    );

    if (!cart) {
      cart = new Cart({
        user: type === "user" ? ownerId : undefined,
        guestId: type === "guest" ? ownerId : undefined,
        items: [],
        totalAmount: 0,
        totalItems: 0,
      });
      await cart.save();
    }

    return res.status(200).json({
      success: true,
      message: "Cart fetched successfully",
      cart,
    });
  } catch (error) {
    console.error("Error fetching cart:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching cart",
      error: error.message,
    });
  }
});

router.post("/add", async (req, res) => {
  try {
    const owner = getOwnerFromRequest(req);
    if (!owner) {
      return res.status(400).json({
        success: false,
        message: "No user or guestId provided",
      });
    }

    const { type, filter, ownerId } = owner;
    const { itemId } = req.body;

    if (!itemId) {
      return res.status(400).json({
        success: false,
        message: "itemId is required",
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }
    if (item.amount <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Item is out of stock" });
    }

    let cart = await Cart.findOne(filter);
    if (!cart) {
      cart = new Cart({
        user: type === "user" ? ownerId : undefined,
        guestId: type === "guest" ? ownerId : undefined,
        items: [],
        totalAmount: 0,
        totalItems: 0,
      });
    }

    const itemIndex = cart.items.findIndex(
      (it) => it.item.toString() === itemId
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += 1;
    } else {
      cart.items.push({
        item: itemId,
        quantity: 1,
        price: item.price,
      });
    }

    item.amount -= 1;
    updateCartTotals(cart);

    await item.save();
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Item added to cart",
      cart,
    });
  } catch (error) {
    console.error("Error adding item to cart:", error);
    return res.status(500).json({
      success: false,
      message: "Error adding item to cart",
      error: error.message,
    });
  }
});

router.put("/update", async (req, res) => {
  try {
    const owner = getOwnerFromRequest(req);
    if (!owner) {
      return res.status(400).json({
        success: false,
        message: "No user or guestId provided",
      });
    }
    const { filter } = owner;

    const { itemId, quantity } = req.body;
    if (!itemId || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "itemId and valid quantity are required",
      });
    }

    let cart = await Cart.findOne(filter).populate(
      "items.item",
      "itemCode price coverImage amount"
    );
    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    const cartItem = cart.items.find(
      (it) => it.item._id.toString() === itemId
    );
    if (!cartItem) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found in cart" });
    }

    const itemDetails = await Item.findById(itemId);
    if (!itemDetails) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found in store" });
    }

    const diff = quantity - cartItem.quantity;

    if (diff > 0) {
      if (itemDetails.amount < diff) {
        return res.status(400).json({
          success: false,
          message: "Not enough stock available",
        });
      }
      itemDetails.amount -= diff;
    } else if (diff < 0) {
      itemDetails.amount += Math.abs(diff);
    }

    cartItem.quantity = quantity;
    updateCartTotals(cart);

    await itemDetails.save();
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      cart,
    });
  } catch (error) {
    console.error("Error updating cart:", error);
    return res.status(500).json({
      success: false,
      message: "Error updating cart",
      error: error.message,
    });
  }
});

router.delete("/remove", async (req, res) => {
  try {
    const owner = getOwnerFromRequest(req);
    if (!owner) {
      return res.status(400).json({
        success: false,
        message: "No user or guestId provided",
      });
    }
    const { filter } = owner;

    const { itemId } = req.body;
    if (!itemId) {
      return res.status(400).json({
        success: false,
        message: "itemId is required",
      });
    }

    let cart = await Cart.findOne(filter).populate(
      "items.item",
      "itemCode price coverImage amount"
    );
    if (!cart) {
      return res
        .status(404)
        .json({ success: false, message: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      (it) => it.item._id.toString() === itemId
    );
    if (itemIndex === -1) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found in cart" });
    }

    const cartItem = cart.items[itemIndex];
    const itemDetails = await Item.findById(itemId);

    if (itemDetails) {
      itemDetails.amount += cartItem.quantity;
      await itemDetails.save();
    }

    cart.items.splice(itemIndex, 1);
    updateCartTotals(cart);
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart,
    });
  } catch (error) {
    console.error("Error removing item from cart:", error);
    return res.status(500).json({
      success: false,
      message: "Error removing item from cart",
      error: error.message,
    });
  }
});

module.exports = router;
