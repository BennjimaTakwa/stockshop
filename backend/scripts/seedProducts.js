require("dotenv").config();
const mongoose = require("mongoose");
const Supplier = require("../models/Supplier");
const Product = require("../models/Product");

// Adds demo data, only if the catalog is empty.
const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    if (await Product.exists({})) {
      throw new Error("Products already exist");
    }

    const [supplierA, supplierB] = await Supplier.create([
      { name: "Sousse Informatique", email: "contact@sousse-info.example", phone: "73000001" },
      { name: "Tunis Hardware", email: "contact@tunis-hardware.example", phone: "71000002" },
    ]);

    await Product.create([
      { name: "Clavier", description: "Clavier USB AZERTY", price: 45, stock: 10, suppliers: [supplierA._id, supplierB._id] },
      { name: "Souris", description: "Souris sans fil", price: 29.5, stock: 25, suppliers: [supplierA._id] },
      { name: "Écran 24 pouces", description: "Écran Full HD", price: 420, stock: 4, suppliers: [supplierB._id] },
      { name: "Casque", description: "Casque avec micro", price: 89.9, stock: 0, suppliers: [supplierB._id] },
    ]);

    console.log("Demo products created");
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();
