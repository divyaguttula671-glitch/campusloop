const User = require('../models/User');
const Resource = require('../models/Resource');
const ExchangeRequest = require('../models/ExchangeRequest');
const Report = require('../models/Report');

// @desc    Get high-level admin statistics and metrics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalResources,
      availableResources,
      totalRequests,
      completedTransactions,
      pendingReportsCount,
      recentUsers,
      recentReports,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ accountStatus: 'active' }),
      User.countDocuments({ accountStatus: 'suspended' }),
      Resource.countDocuments(),
      Resource.countDocuments({ availability: 'Available' }),
      ExchangeRequest.countDocuments(),
      ExchangeRequest.countDocuments({ status: { $in: ['Completed', 'Returned'] } }),
      Report.countDocuments({ status: 'Pending' }),
      User.find().sort({ createdAt: -1 }).limit(5).select('-passwordHash'),
      Report.find({ status: 'Pending' })
        .populate('reporter', 'name email')
        .populate('reportedResource', 'title owner')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        suspendedUsers,
        totalResources,
        availableResources,
        totalRequests,
        completedTransactions,
        pendingReportsCount,
      },
      recentUsers,
      recentReports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search and pagination
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role, status, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role && role !== 'All') {
      query.role = role;
    }
    if (status && status !== 'All') {
      query.accountStatus = status;
    }
    if (search && search.trim() !== '') {
      const sanitized = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: sanitized, $options: 'i' } },
        { email: { $regex: sanitized, $options: 'i' } },
        { college: { $regex: sanitized, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
      currentPage: pageNum,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend or activate a user account
// @route   PATCH /api/admin/users/:id/status
// @access  Private (Admin only)
const updateUserStatus = async (req, res, next) => {
  try {
    const { accountStatus } = req.body;
    if (!['active', 'suspended'].includes(accountStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "active" or "suspended".',
      });
    }

    // Prevent self-suspension
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Administrators cannot suspend their own account.',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { accountStatus },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `User status changed to ${accountStatus}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reports for admin moderation
// @route   GET /api/admin/reports
// @access  Private (Admin only)
const getAllReports = async (req, res, next) => {
  try {
    const { status = 'All' } = req.query;
    const query = {};
    if (status !== 'All') {
      query.status = status;
    }

    const reports = await Report.find(query)
      .populate('reporter', 'name email college')
      .populate('reportedResource')
      .populate('reportedUser', 'name email college')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update report status and resolution notes
// @route   PATCH /api/admin/reports/:id
// @access  Private (Admin only)
const updateReportStatus = async (req, res, next) => {
  try {
    const { status, adminResolution } = req.body;
    const allowed = ['Pending', 'Reviewed', 'Resolved', 'Dismissed'];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowed.join(', ')}`,
      });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminResolution: adminResolution || '',
        resolvedBy: req.user._id,
      },
      { new: true }
    )
      .populate('reporter', 'name email')
      .populate('reportedResource');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Report status updated.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin deletion of inappropriate listing
// @route   DELETE /api/admin/resources/:id
// @access  Private (Admin only)
const deleteResourceByAdmin = async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    // Dismiss or resolve open reports for this resource
    await Report.updateMany(
      { reportedResource: req.params.id, status: 'Pending' },
      { status: 'Resolved', adminResolution: 'Resource removed by administrator.' }
    );

    return res.status(200).json({
      success: true,
      message: 'Resource removed by administrator moderation.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getAllUsers,
  updateUserStatus,
  getAllReports,
  updateReportStatus,
  deleteResourceByAdmin,
};
