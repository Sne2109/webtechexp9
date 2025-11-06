const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  username:  { type: String, required: true, unique: true, trim: true, index: true },
  password:  { type: String, required: true }, // hashed
  created_at:{ type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
