// server/routes/users.js
const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/UserSchema");

// helper: collect missing
const required = (k, v) => (v ? null : k);

// POST /api/users/register
router.post("/register", async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      address,
      username,
      password,
      phone,
    } = req.body;

    const missing = [
      required("first_name", first_name),
      required("last_name", last_name),
      required("email", email),
      required("address", address),
      required("username", username),
      required("password", password),
    ].filter(Boolean);

    if (missing.length) {
      return res
        .status(400)
        .json({ message: "Missing required fields", fields: missing });
    }

    const lowerEmail = email.toLowerCase();
    const existing = await User.findOne({
      $or: [{ email: lowerEmail }, { username }],
    });
    if (existing) {
      const field = existing.email === lowerEmail ? "email" : "username";
      return res
        .status(400)
        .json({ message: `This ${field} is already in use`, field });
    }

    const newUser = new User({
      first_name,
      last_name,
      email: lowerEmail,
      address,
      username,
      password, // (currently stored as plain text)
      phone,
    });
    await newUser.save();

    const { password: _omit, ...safe } = newUser.toObject();
    return res
      .status(201)
      .json({ message: "User registered successfully", user: safe });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
});

// POST /api/users/signin
router.post("/signin", async (req, res) => {
  try {
    const { email, username, password } = req.body;

    if (!password || (!email && !username)) {
      const fields = [];
      if (!password) fields.push("password");
      if (!email && !username) fields.push("username_or_email");
      return res
        .status(400)
        .json({ message: "Missing required fields", fields });
    }

    const query = email
      ? { email: (email || "").toLowerCase() }
      : { username };

    const user = await User.findOne(query);
    if (!user) {
      return res.status(404).json({ message: "username wrong" });
    }

    if (user.password !== password) {
      return res.status(401).json({ message: "password wrong" });
    }

    // 🔹 build JWT payload
    const payload = {
      user: { id: user._id },
    };

    // 🔹 sign token
    const token = jwt.sign(payload, process.env.SECRET_KEY, {
      expiresIn: "1d",
    });

    const { password: _omit, ...safe } = user.toObject();

    return res.json({
      success: true,
      message: "login success",
      token,
      user: safe,
    });
  } catch (err) {
    console.error("SIGNIN ERROR:", err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
