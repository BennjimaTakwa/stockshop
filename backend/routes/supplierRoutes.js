const express = require("express");
const {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require("../controllers/supplierController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/", protect, adminOnly, getSuppliers);
router.get("/:id", protect, adminOnly, getSupplierById);
router.post("/", protect, adminOnly, createSupplier);
router.put("/:id", protect, adminOnly, updateSupplier);
router.delete("/:id", protect, adminOnly, deleteSupplier);

module.exports = router;
