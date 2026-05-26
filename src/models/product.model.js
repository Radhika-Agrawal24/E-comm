const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  image: String,
  discount: { type: Number, default: 0 },
  bgColor: String,
  panelColor: String,
  txtColor: String
});

module.exports = mongoose.model("Product", productSchema);
