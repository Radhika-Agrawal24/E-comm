const mongoose = require("mongoose");

const debug = require('debug')('development:mongoose');

const connectDB = async () => {
  try {
    const res = await mongoose.connect(process.env.MONGO_URI);
    if (res) {
   console.log("MongoDB connected");
  } }catch (error) {
   debug('MongoDB connection error:', error);
}
  
};

module.exports = connectDB;





