const express= require('express')
const app = express();
const cookieParser= require('cookie-parser')
const path = require('path')
const connectDB= require('./src/config/mongoose-connection.js')
require('dotenv').config()
const ownersRouter= require("./src/routes/ownersRouter.js")
const productsRouter= require("./src/routes/productsRouter.js")
const usersRouter= require("./src/routes/usersRouter.js")
const productModel= require("./src/models/product.model.js")
const cartRouter= require('./src/routes/cartRouter.js')
app.use(express.urlencoded({ extended: true })); 
app.use(express.json())
app.use(cookieParser())
app.use(express.static(path.join(__dirname,"public")))
app.set("view engine","ejs")
app.set("views", path.join(__dirname, "views"));



connectDB()

app.get("/", (req, res) => {
  res.redirect("/login"); // default page
});
app.get("/register", (req, res) => {
  res.render("register");
});

app.get("/login", (req, res) => {
  res.render("login");
});



app.get("/shop", async (req, res) => {
  try {
    const products = await productModel.find();
    res.render("shop", { products });
  } catch (error) {
    console.error("Error loading products:", error);
    res.status(500).send("Server error");
  }
});
 



app.use("/owners",ownersRouter)
app.use("/products",productsRouter)
app.use("/users",usersRouter)
app.use("/cart", cartRouter);
app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});