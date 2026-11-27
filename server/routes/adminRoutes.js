const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getAllUsers,
  updateUserStatus,
  getAllReports,
  updateReportStatus,
  deleteResourceByAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication AND 'admin' role
router.use(protect, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/reports', getAllReports);
router.patch('/reports/:id', updateReportStatus);
router.delete('/resources/:id', deleteResourceByAdmin);

module.exports = router;
