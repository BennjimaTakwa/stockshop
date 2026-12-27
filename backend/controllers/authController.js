const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Profile = require("../models/Profile");

const createToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// Only these fields are sent to the client, never the password hash.
const formatUser = (user) => {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
};

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ message: "Le mot de passe doit contenir au moins 8 caractères" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // role is not read from req.body, so nobody can register as admin.
  const user = await User.create({ name, email, password: hashedPassword });
  await Profile.create({ user: user._id });

  res.status(201).json({ token: createToken(user._id), user: formatUser(user) });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email et mot de passe obligatoires" });
  }

  // The schema hides the password (select: false), so we ask for it here.
  const user = await User.findOne({ email }).select("+password");
  const isPasswordCorrect = user && (await bcrypt.compare(password, user.password));

  if (!isPasswordCorrect) {
    return res.status(401).json({ message: "Email ou mot de passe incorrect" });
  }

  res.status(200).json({ token: createToken(user._id), user: formatUser(user) });
};

// GET /api/auth/me
const getMe = (req, res) => {
  res.status(200).json(formatUser(req.user));
};

module.exports = { register, login, getMe };
