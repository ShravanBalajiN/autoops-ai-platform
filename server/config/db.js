const mongoose = require("mongoose");

const connectDB = async () => {
  try {

    await mongoose.connect("mongodb://127.0.0.1:27017/autoops-ai");

    console.log("✅ MongoDB Connected");

  } catch (error) {
    console.log("Mongo Error:", error);
  }
};

module.exports = connectDB;