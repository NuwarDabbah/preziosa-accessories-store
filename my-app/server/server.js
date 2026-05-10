// server/server.js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load .env variables
dotenv.config();

// Create app
const app = express();

// Middlewares
app.use(
  cors({
    origin: "http://localhost:3000", // your React app
    credentials: true,
  })
);
app.use(express.json()); // parse JSON bodies

// Connect to MongoDB
connectDB();

// Routes
app.use("/api/users", require("./routes/users"));         // login / register / profile
app.use("/api/categories", require("./routes/category")); // categories
app.use("/api/items", require("./routes/item"));          // products
app.use("/api/orders", require("./routes/orders"));       // orders (you can later add auth if you want)
app.use("/api/carts", require("./routes/carts"));
app.use("/api/reviews", require("./routes/reviews"));     // reviews

// Optional: simple check route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
