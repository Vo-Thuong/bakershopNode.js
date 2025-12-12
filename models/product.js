// models/product.js

const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ProductSchema = new Schema({
  ten: {
    type: String,
    required: true,
    trim: true,
  },
  gia: {
    type: Number,
    required: true,
    min: 0,
  },
  mo_ta: {
    type: String,
    default: "",
  },
  anh: {
    // Đường dẫn ảnh hoặc tên file ảnh
    type: String,
    default: "no_image.png",
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Product", ProductSchema);
