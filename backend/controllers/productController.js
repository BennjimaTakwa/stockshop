const Product = require("../models/Product");
const Supplier = require("../models/Supplier");

const stockChangedMessage = "Le stock a changé pendant la modification. Vérifiez le stock puis enregistrez à nouveau.";

// ref does not check that the supplier exists, so we count the ids found.
const suppliersExist = async (supplierIds) => {
  const count = await Supplier.countDocuments({ _id: { $in: supplierIds } });
  return count === supplierIds.length;
};

// GET /api/products
const getProducts = async (req, res) => {
  const products = await Product.find().populate("suppliers", "name").sort({ createdAt: -1 });
  res.status(200).json(products);
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate("suppliers", "name");

  if (!product) {
    return res.status(404).json({ message: "Produit introuvable" });
  }

  res.status(200).json(product);
};

// POST /api/products
const createProduct = async (req, res) => {
  const { name, description, price, stock, suppliers = [] } = req.body || {};

  if (!Array.isArray(suppliers) || !(await suppliersExist(suppliers))) {
    return res.status(400).json({ message: "Un fournisseur est invalide" });
  }

  const product = await Product.create({ name, description, price, stock, suppliers });
  await product.populate("suppliers", "name");
  res.status(201).json(product);
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
  const { name, description, price, stock, expectedStock, suppliers = [] } = req.body || {};
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Produit introuvable" });
  }

  if (!Array.isArray(suppliers) || !(await suppliersExist(suppliers))) {
    return res.status(400).json({ message: "Un fournisseur est invalide" });
  }

  product.set({ name, description, price, suppliers });

  // Without a stock in the request, the current stock is kept.
  if (stock !== undefined) {
    if (expectedStock !== undefined) {
      if (product.stock !== expectedStock) {
        return res.status(409).json({ message: stockChangedMessage });
      }

      // Checked again by MongoDB during the save, in case an order arrives just now.
      product.$where = { stock: expectedStock };
    }

    product.stock = stock;
  }

  try {
    await product.save();
  } catch (error) {
    if (error.name === "DocumentNotFoundError") {
      return res.status(409).json({ message: stockChangedMessage });
    }
    throw error;
  }

  await product.populate("suppliers", "name");
  res.status(200).json(product);
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Produit introuvable" });
  }

  res.status(200).json({ message: "Produit supprimé" });
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
