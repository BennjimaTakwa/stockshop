const Supplier = require("../models/Supplier");
const Product = require("../models/Product");

// GET /api/suppliers
const getSuppliers = async (req, res) => {
  const suppliers = await Supplier.find().sort({ name: 1 });
  res.status(200).json(suppliers);
};

// GET /api/suppliers/:id
const getSupplierById = async (req, res) => {
  const supplier = await Supplier.findById(req.params.id);

  if (!supplier) {
    return res.status(404).json({ message: "Fournisseur introuvable" });
  }

  res.status(200).json(supplier);
};

// POST /api/suppliers
const createSupplier = async (req, res) => {
  const { name, email, phone } = req.body || {};
  const supplier = await Supplier.create({ name, email, phone });
  res.status(201).json(supplier);
};

// PUT /api/suppliers/:id
const updateSupplier = async (req, res) => {
  const { name, email, phone } = req.body || {};
  const supplier = await Supplier.findById(req.params.id);

  if (!supplier) {
    return res.status(404).json({ message: "Fournisseur introuvable" });
  }

  supplier.set({ name, email, phone });
  await supplier.save();
  res.status(200).json(supplier);
};

// DELETE /api/suppliers/:id
const deleteSupplier = async (req, res) => {
  const isUsed = await Product.exists({ suppliers: req.params.id });

  if (isUsed) {
    return res.status(409).json({ message: "Ce fournisseur est encore lié à un produit" });
  }

  const supplier = await Supplier.findByIdAndDelete(req.params.id);

  if (!supplier) {
    return res.status(404).json({ message: "Fournisseur introuvable" });
  }

  res.status(200).json({ message: "Fournisseur supprimé" });
};

module.exports = { getSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier };
