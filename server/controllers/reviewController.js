const Review = require('../models/Review');
const ExchangeRequest = require('../models/ExchangeRequest');

// @desc    Submit a review after a completed transaction
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { requestId, rating, comment } = req.body;

    if (!requestId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Request ID and rating (1-5) are required.',
      });
    }

    const request = await ExchangeRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Exchange transaction not found.',
      });
    }

    // Must be completed or returned
    if (!['Completed', 'Returned'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: 'Reviews can only be submitted for completed or returned exchanges.',
      });
    }

    const isRequester = request.requester.toString() === req.user._id.toString();
    const isOwner = request.owner.toString() === req.user._id.toString();

    if (!isRequester && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You were not a participant in this exchange transaction.',
      });
    }

    // Determine who is being reviewed: the OTHER party
    const reviewedUserId = isRequester ? request.owner : request.requester;

    // Check if review already exists
    const existing = await Review.findOne({
      request: requestId,
      reviewer: req.user._id,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this transaction.',
      });
    }

    const review = await Review.create({
      reviewer: req.user._id,
      reviewedUser: reviewedUserId,
      request: requestId,
      rating: Number(rating),
      comment: comment || '',
    });

    const populatedReview = await Review.findById(review._id)
      .populate('reviewer', 'name profileImage college department');

    return res.status(201).json({
      success: true,
      message: 'Thank you for your feedback!',
      review: populatedReview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a user
// @route   GET /api/users/:id/reviews
// @access  Public
const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewedUser: req.params.id })
      .populate('reviewer', 'name profileImage college department')
      .sort({ createdAt: -1 });

    const totalRating = reviews.reduce((acc, curr) => acc + curr.rating, 0);
    const averageRating = reviews.length > 0 ? (totalRating / reviews.length).toFixed(1) : 0;

    return res.status(200).json({
      success: true,
      count: reviews.length,
      averageRating: Number(averageRating),
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getUserReviews,
};
