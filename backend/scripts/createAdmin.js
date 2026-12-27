require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const Profile = require("../models/Profile");

const createAdmin = async () => {
  const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  try {
    if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
      throw new Error("ADMIN_PASSWORD must contain at least 8 characters");
    }

    await mongoose.connect(MONGO_URI);
    const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const admin = await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password, role: "admin" });
    await Profile.create({ user: admin._id });
    console.log("Admin created:", admin.email);
  } catch (error) {
    console.error("Admin not created:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
