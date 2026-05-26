const express = require('express');
const router = express.Router();
const ownerModel = require("../models/owner.model.js");
const productModel = require("../models/product.model.js");
const userModel = require('../models/user.model.js');

// Base route
router.get('/', (req, res) => {
  res.send('Hey, it is owner route');
});

// Create owner (only once)
router.post('/create', async (req, res) => {
  try {
    let owners = await ownerModel.find();
    if (owners.length > 0)
      return res.status(403).json({ message: "You don't have permission to create another owner" });

    let { fullname, email, password, contact } = req.body;
    await ownerModel.create({ fullname, email, password, contact });

    res.status(201).json({ message: "Owner created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


// ✅ Owner Login (GET)
router.get('/login', (req, res) => {
  console.log("Request Body:", req.body);

  res.render('owner-login'); // make an EJS file views/owner-login.ejs
});


// ✅ Owner Login (POST)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const owner = await ownerModel.findOne({ email });

    if (!owner) {
      return res.send('Owner not found');
    }

    if (owner.password !== password) {
      return res.send('Incorrect password');
    }

    // Login successful
    res.redirect('/owners/add-product');
  } catch (error) {
    console.error(error);
    res.status(500).send('Login failed');
  }
});


// ✅ Add Product Form (GET)
router.get("/add-product", (req, res) => {
  res.render("createProduct"); // this will open your EJS form
});


// ✅ Handle Product Creation (POST)
router.post("/add-product", async (req, res) => {
  try {
    const { name, description, price, image } = req.body;
    await productModel.create({ name, description, price, image });
    res.redirect("/products"); // redirects to product list page
  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating product");
  }
});


module.exports = router;
