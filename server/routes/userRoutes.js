const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateMyProfile,
  getMySavedResources,
  getDashboardSummary,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// Private endpoints for current user
router.get('/me/saved', protect, getMySavedResources);
router.get('/me/dashboard-summary', protect, getDashboardSummary);
router.patch('/me', protect, upload.single('profileImage'), updateMyProfile);

// Public student profile
router.get('/:id', getUserProfile);

module.exports = router;
