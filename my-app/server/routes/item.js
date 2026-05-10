// routes/item.js
const express = require("express");
const mongoose = require("mongoose");
const Item = require("../models/ItemSchema");
const Category = require("../models/CategorySchema");

const router = express.Router();

/** Helper: convert name to slug (لو حبيتي لاحقًا) */
function toSlug(s) {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9א-ת]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/* -----------------------------------------------------------
   POST /api/items
   Create a new item
----------------------------------------------------------- */
router.post("/", async (req, res) => {
  try {
    const { itemCode, price, amount, coverImage, categoryName } = req.body;

    if (!itemCode || !price || amount == null || !categoryName) {
      return res.status(400).json({
        message: "itemCode, price, amount, and categoryName are required",
      });
    }

    let category = await Category.findOne({ name: categoryName });

    if (!category) {
      category = await Category.create({
        name: categoryName,
        slug: toSlug(categoryName),
      });
    }

    const item = await Item.create({
      itemCode,
      price,
      amount,
      coverImage,
      category: category._id,
      inStock: amount > 0,
    });

    return res.status(201).json({
      message: "Item created successfully",
      item,
    });
  } catch (err) {
    console.error("POST /api/items error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* -----------------------------------------------------------
   GET /api/items
   Get all items
----------------------------------------------------------- */
router.get("/", async (req, res) => {
  try {
    const items = await Item.find().populate("category", "name");
    return res.json(items);
  } catch (err) {
    console.error("GET /api/items error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* -----------------------------------------------------------
   GET /api/items/getItems
   Alias ל־frontend ישן
----------------------------------------------------------- */
router.get("/getItems", async (req, res) => {
  try {
    const items = await Item.find().populate("category", "name");
    return res.json(items);
  } catch (err) {
    console.error("GET /api/items/getItems error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* -----------------------------------------------------------
   GET /api/items/by-category/:slug
   Filter items by category name (Rings / Bracelets / Necklaces / earring / sets)
----------------------------------------------------------- */
router.get("/by-category/:slug", async (req, res) => {
  try {
    const raw = String(req.params.slug || "").trim();
    const slugLower = raw.toLowerCase();

    // נגזור גם צורת יחיד: Rings -> ring, Earrings -> earring
    const singular =
      slugLower.endsWith("s") && slugLower.length > 1
        ? slugLower.slice(0, -1)
        : slugLower;

    // כל האייטמים עם שם הקטגוריה
    const allItems = await Item.find().populate("category", "name").lean();

    // לסתכל מה השרת רואה (ל־debug בקונסול)
    console.log("by-category slug =", raw, "all category names =",
      [...new Set(allItems.map(it => (it.category && it.category.name) || "NO_CAT"))]
    );

    // פילטור לפי שם הקטגוריה
    const items = allItems.filter((it) => {
      const nameLower = ((it.category && it.category.name) || "").toLowerCase();
      return nameLower === slugLower || nameLower === singular;
    });

    return res.json({
      category: raw,
      count: items.length,
      items,
    });
  } catch (err) {
    console.error("GET /api/items/by-category/:slug error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
