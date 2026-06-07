const { requireDb } = require('../config/db');
const User = require('../models/User.model');
const { success, error } = require('../utils/response');

async function getMe(req, res, next) {
  try {
    requireDb();
    return success(res, req.user.toPublicJSON());
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    requireDb();
    const { name, profilePhoto, homeLocation, pickupRadiusKm, emergencyContact } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (profilePhoto !== undefined) updates.profilePhoto = profilePhoto;
    if (homeLocation !== undefined) updates.homeLocation = homeLocation;
    if (pickupRadiusKm !== undefined) updates.pickupRadiusKm = pickupRadiusKm;
    if (emergencyContact !== undefined) updates.emergencyContact = emergencyContact;

    const user = await User.findByIdAndUpdate(req.userId, updates, {
      new: true,
      runValidators: true,
    });

    return success(res, user.toPublicJSON(), 'Profile updated');
  } catch (err) {
    return next(err);
  }
}

async function updateLanguage(req, res, next) {
  try {
    requireDb();
    const { language } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { language },
      { new: true, runValidators: true }
    );
    return success(res, user.toPublicJSON(), 'Language updated');
  } catch (err) {
    return next(err);
  }
}

module.exports = { getMe, updateProfile, updateLanguage };
