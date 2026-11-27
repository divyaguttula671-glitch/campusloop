const Report = require('../models/Report');
const Resource = require('../models/Resource');

// @desc    Submit a moderation report for an inappropriate resource or user
// @route   POST /api/reports
// @access  Private
const createReport = async (req, res, next) => {
  try {
    const { resourceId, reportedUserId, reason, description } = req.body;

    if (!reason || !description) {
      return res.status(400).json({
        success: false,
        message: 'Reason and detailed description are required.',
      });
    }

    if (!resourceId && !reportedUserId) {
      return res.status(400).json({
        success: false,
        message: 'A target resource or user must be specified.',
      });
    }

    const report = await Report.create({
      reporter: req.user._id,
      reportedResource: resourceId || undefined,
      reportedUser: reportedUserId || undefined,
      reason,
      description,
      status: 'Pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Report submitted for administrator review. Thank you for keeping CampusLoop safe.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
};
