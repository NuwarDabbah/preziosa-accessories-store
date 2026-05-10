const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {//trim removes whitespace
    first_name: { type: String, required: true, trim: true },
    last_name:  { type: String, required: true, trim: true },
    email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone:      { type: String, default: "", trim: true },
    address:    { type: String, default: "", trim: true },
    username:   { type: String, required: true, unique: true, trim: true},
    password:   { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
