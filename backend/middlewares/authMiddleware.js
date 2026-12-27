const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Authentication: who is making this request?
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Connexion requise" });
  }

  const token = authHeader.split(" ")[1];
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Token invalide ou expiré" });
  }

  const user = await User.findById(decoded.id);

  if (!user) {
    return res.status(401).json({ message: "Ce compte n'existe plus" });
  }

  req.user = user;
  next();
};

// Authorization: is this user allowed to do it? Always used after protect.
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès réservé à l'administrateur" });
  }

  next();
};

module.exports = { protect, adminOnly };
