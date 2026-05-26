const express = require("express");
const router = express.Router();
const userModel = require("../models/user.model");
const productModel = require("../models/product.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ------------------ REGISTER USER ------------------
router.post("/register", async (req, res) => {
  try {
    const { fullname, email, password } = req.body;

    // Validation
    if (!fullname || !email || !password) {
      return res.render("register", { error: "All fields are required" });
    }

    // Check if user exists
    const existing = await userModel.findOne({ email });
    if (existing) {
      return res.render("register", { error: "Email already registered" });
    }

    // Create user
    const hashed = await bcrypt.hash(password, 10);
    const user = await userModel.create({ fullname, email, password: hashed });

    // Generate token
    const token = jwt.sign({ id: user._id }, "yourSecretKey", { expiresIn: "1d" });
    res.cookie("token", token, { httpOnly: true });

    // Redirect to shop after registration
    return res.redirect("/shop");

  } catch (err) {
    console.error("Register error:", err);
    return res.render("register", { error: "Something went wrong. Try again." });
  }
});

// ------------------ LOGIN USER ------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.render("login", { error: "All fields are required" });

    const user = await userModel.findOne({ email });
    if (!user)
      return res.render("login", { error: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.render("login", { error: "Invalid email or password" });

    const token = jwt.sign({ id: user._id }, "yourSecretKey", { expiresIn: "1d" });
    res.cookie("token", token, { httpOnly: true });

    // Redirect to shop after successful login
    return res.redirect("/shop");

  } catch (err) {
    console.error("Login error:", err);
    return res.render("login", { error: "Server error. Try again later." });
  }
});

// ------------------ VERIFY USER MIDDLEWARE ------------------
function verifyUser(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect("/login");

  try {
    const decoded = jwt.verify(token, "yourSecretKey");
    req.user = decoded;
    next();
  } catch (err) {
    return res.redirect("/login");
  }
}

// ------------------ CHECK AUTH ------------------
router.get("/check-auth", (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.json({ authenticated: false });
  try {
    jwt.verify(token, "yourSecretKey");
    res.json({ authenticated: true });
  } catch {
    res.json({ authenticated: false });
  }
});

// ------------------ GET ALL PRODUCTS ------------------
router.get("/products", async (req, res) => {
  try {
    const products = await productModel.find();
    res.json(products);
  } catch (err) {
    console.error("Product load error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------ ADD TO CART ------------------
router.post("/cart", verifyUser, async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await userModel.findById(req.user.id);
    const product = await productModel.findById(productId);

    if (!product) return res.status(404).json({ message: "Product not found" });

    const existingItem = user.cart.find(
      (item) => item.product && item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      user.cart.push({ product: product._id, quantity: 1 });
    }

    await user.save();

    res.redirect("/users/cart");
  } catch (err) {
    console.error("Cart error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------ GET CART ITEMS (API for frontend) ------------------
router.get("/cart-items", verifyUser, async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id).populate("cart.product");
    if (!user) return res.status(404).json({ message: "User not found" });

    const cart = user.cart.map(item => ({
      name: item.product?.name || "Unknown Product",
      price: item.product?.price || 0,
      image: item.product?.image || "/images/default.jpg",
      quantity: item.quantity,
    }));

    res.json({ cart });
  } catch (err) {
    console.error("Error fetching cart:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ------------------ RENDER CART PAGE ------------------
router.get("/cart", verifyUser, async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id).populate("cart.product");
    res.render("cart", { cartItems: user.cart });
  } catch (err) {
    console.error("Cart load error:", err);
    res.status(500).send("Server error");
  }
});

// ------------------ LOGOUT ------------------
router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});

module.exports = router;
