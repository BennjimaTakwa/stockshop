const Profile = require("../models/Profile");

// GET /api/profile
const getMyProfile = async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id }).populate("user", "name email");

  if (!profile) {
    return res.status(404).json({ message: "Profil introuvable" });
  }

  res.status(200).json(profile);
};

// PUT /api/profile
const updateMyProfile = async (req, res) => {
  const { phone, address } = req.body || {};

  const profile = await Profile.findOneAndUpdate(
    { user: req.user._id },
    { phone, address },
    { returnDocument: "after", runValidators: true }
  ).populate("user", "name email");

  if (!profile) {
    return res.status(404).json({ message: "Profil introuvable" });
  }

  res.status(200).json(profile);
};

module.exports = { getMyProfile, updateMyProfile };
