const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/UserSchema");

const JWT_SECRET = process.env.JWT_SECRET || process.env.SECRET_KEY;

function toSafeUser(userDoc) {
  const { password, __v, ...safe } = userDoc.toObject ? userDoc.toObject() : userDoc;
  return safe;
}

// 🟢 Register
async function registerUser(req, res) {
  try {
    const { first_name, last_name, email, address, username, password, phone } = req.body;

    if (!first_name || !last_name || !email || !address || !username || !password)
      return res.status(400).json({ message: "All required fields must be provided" });

    const exists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (exists)
      return res.status(400).json({ message: "Email or username already in use" });

    const hashed = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      first_name,
      last_name,
      email: email.toLowerCase(),
      address,
      username,
      password: hashed,
      phone,
    });

    const token = jwt.sign({ sub: newUser._id, username: newUser.username }, JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(201).json({ message: "User registered successfully", user: toSafeUser(newUser), token });
  } catch (err) {
    console.error("[registerUser]", err);
    res.status(500).json({ message: "Server error" });
  }
}

// 🟢 Login
async function loginUser(req, res) {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password)
      return res.status(400).json({ message: "identifier and password are required" });

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    });

    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ sub: user._id, username: user.username }, JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(200).json({ message: "Login successful", user: toSafeUser(user), token });
  } catch (err) {
    console.error("[loginUser]", err);
    res.status(500).json({ message: "Server error" });
  }
}

// 🟢 Get user by ID
async function getUserById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid user id" });

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(toSafeUser(user));
  } catch (err) {
    console.error("[registerUser]", err.message, err.stack);
    res.status(500).json({ message: "Server error" });
  }
}

module.exports = { registerUser, loginUser, getUserById };
