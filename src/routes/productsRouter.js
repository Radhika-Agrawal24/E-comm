const express = require('express');
const router = express.Router();
const Product = require('../models/product.model');

router.get('/', async (req, res) => {
  try {
    const products = await Product.find(); // fetch all products from DB
    res.render('product', { products });   // <-- pass it here
  } catch (error) {
    console.log(error);
    res.status(500).send('Error fetching products');
  }
});

module.exports = router;
