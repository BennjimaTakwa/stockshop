const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");

// For each current status, the statuses the admin can choose next.
const nextStatuses = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const isValidItem = (item) => {
  return item && mongoose.isValidObjectId(item.product) && Number.isInteger(item.quantity) && item.quantity >= 1;
};

// Put the quantities back in stock after a failure or a cancellation.
const restoreStock = async (items) => {
  for (const item of items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
  }
};

// POST /api/orders
const createOrder = async (req, res) => {
  const { items } = req.body || {};

  if (!Array.isArray(items) || items.length === 0 || !items.every(isValidItem)) {
    return res.status(400).json({ message: "Les articles de la commande sont invalides" });
  }

  const orderItems = [];

  try {
    for (const item of items) {
      // Check and decrease the stock in one single operation.
      const product = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );

      if (!product) {
        await restoreStock(orderItems);
        return res.status(409).json({ message: "Produit introuvable ou stock insuffisant" });
      }

      // The saved price comes from the database, never from the client.
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });

      // The client can send the price it displayed, only to detect a change.
      if (item.price !== undefined && item.price !== product.price) {
        await restoreStock(orderItems);
        return res.status(409).json({
          message: "Le prix d'un article a changé. Vérifiez le nouveau total puis commandez à nouveau.",
        });
      }
    }

    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalPrice: Number(total.toFixed(3)),
    });

    res.status(201).json(order);
  } catch (error) {
    await restoreStock(orderItems);
    throw error;
  }
};

// GET /api/orders/mine
const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json(orders);
};

// GET /api/orders
const getAllOrders = async (req, res) => {
  const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
  res.status(200).json(orders);
};

// PATCH /api/orders/:id/cancel
const cancelMyOrder = async (req, res) => {
  // The filter accepts only my own order, and only if it is still pending.
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: "pending" },
    { status: "cancelled" },
    { returnDocument: "after" }
  );

  if (!order) {
    return res.status(409).json({ message: "Cette commande ne peut pas être annulée" });
  }

  await restoreStock(order.items);
  res.status(200).json(order);
};

// PATCH /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
  const { status } = req.body || {};
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: "Commande introuvable" });
  }

  if (!nextStatuses[order.status].includes(status)) {
    return res.status(409).json({ message: "Changement de statut non autorisé" });
  }

  // The old status in the filter prevents two simultaneous changes.
  const updatedOrder = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    { status },
    { returnDocument: "after" }
  ).populate("user", "name email");

  if (!updatedOrder) {
    return res.status(409).json({ message: "La commande vient d'être modifiée" });
  }

  if (status === "cancelled") {
    await restoreStock(updatedOrder.items);
  }

  res.status(200).json(updatedOrder);
};

module.exports = { createOrder, getMyOrders, getAllOrders, cancelMyOrder, updateOrderStatus };
