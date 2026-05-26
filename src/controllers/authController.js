const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ------------------ REGISTER USER ------------------
module.exports.registerUser = async (req, res) => {
  try {
    const { email, password, fullname } = req.body;

    if (!email || !password || !fullname) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPass = await bcrypt.hash(password, 10);
    const newUser = await userModel.create({
      email,
      password: hashedPass,
      fullname,
    });

    const token = jwt.sign(
      { id: newUser._id },
      process.env.JWT_SECRET || "yourSecretKey",
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { httpOnly: true });

    // Redirect straight to shop after successful register
    return res.redirect("/shop");
  } catch (err) {
    console.error("Register Error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// ------------------ LOGIN USER ------------------
module.exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const comparePass = await bcrypt.compare(password, user.password);
    if (!comparePass) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "yourSecretKey",
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { httpOnly: true });

    // Redirect to shop after successful login
    return res.redirect("/shop");
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
