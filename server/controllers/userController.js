const User = require('../models/User');
const Resource = require('../models/Resource');
const ExchangeRequest = require('../models/ExchangeRequest');
const { processUploadedFile } = require('../middleware/upload');

// @desc    Get public student profile by ID
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found.',
      });
    }

    // Get active listings by this user
    const listings = await Resource.find({
      owner: user._id,
      availability: { $in: ['Available', 'Reserved', 'Borrowed'] },
    }).sort({ createdAt: -1 });

    // Completed exchanges count
    const completedCount = await ExchangeRequest.countDocuments({
      $or: [{ owner: user._id }, { requester: user._id }],
      status: { $in: ['Completed', 'Returned'] },
    });

    return res.status(200).json({
      success: true,
      profile: {
        _id: user._id,
        name: user.name,
        college: user.college,
        department: user.department,
        academicYear: user.academicYear,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        listingsCount: listings.length,
        completedExchangesCount: completedCount,
        activeListings: listings,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PATCH /api/users/me
// @access  Private
const updateMyProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'college', 'department', 'academicYear', 'profileImage'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (req.file) {
      const imageUrl = await processUploadedFile(req.file, req);
      if (imageUrl) updates.profileImage = imageUrl;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's saved resources
// @route   GET /api/users/me/saved
// @access  Private
const getMySavedResources = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedResources',
      populate: { path: 'owner', select: 'name college department' },
    });

    return res.status(200).json({
      success: true,
      savedResources: user.savedResources || [],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard summary counters
// @route   GET /api/users/me/dashboard-summary
// @access  Private
const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      myListingsCount,
      incomingRequestsCount,
      outgoingRequestsCount,
      activeBorrowingsCount,
      completedExchangesCount,
      userDoc,
    ] = await Promise.all([
      Resource.countDocuments({ owner: userId }),
      ExchangeRequest.countDocuments({ owner: userId, status: 'Pending' }),
      ExchangeRequest.countDocuments({ requester: userId, status: 'Pending' }),
      ExchangeRequest.countDocuments({
        $or: [{ owner: userId }, { requester: userId }],
        status: 'Accepted',
        requestType: 'Borrow',
      }),
      ExchangeRequest.countDocuments({
        $or: [{ owner: userId }, { requester: userId }],
        status: { $in: ['Completed', 'Returned'] },
      }),
      User.findById(userId).select('savedResources'),
    ]);

    return res.status(200).json({
      success: true,
      summary: {
        myListingsCount,
        incomingRequestsCount,
        outgoingRequestsCount,
        activeBorrowingsCount,
        completedExchangesCount,
        savedCount: userDoc ? userDoc.savedResources.length : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateMyProfile,
  getMySavedResources,
  getDashboardSummary,
};
