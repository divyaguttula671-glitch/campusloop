const ExchangeRequest = require('../models/ExchangeRequest');
const Resource = require('../models/Resource');
const Notification = require('../models/Notification');

// Helper to create notifications
const createNotification = async ({ recipient, type, title, message, relatedResource, relatedRequest }) => {
  try {
    await Notification.create({
      recipient,
      type,
      title,
      message,
      relatedResource,
      relatedRequest,
    });
  } catch (err) {
    console.error('[Notification] Failed to create notification:', err.message);
  }
};

// @desc    Submit a new borrowing, exchange, or donation request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res, next) => {
  try {
    const { resourceId, message, borrowDurationDays, proposedExchangeItem } = req.body;

    if (!resourceId) {
      return res.status(400).json({
        success: false,
        message: 'Resource identifier is required.',
      });
    }

    const resource = await Resource.findById(resourceId).populate('owner');
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    // Rule 1: Cannot request own resource
    if (resource.owner._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot request your own resource listing.',
      });
    }

    // Rule 2: Cannot request if unavailable
    if (resource.availability !== 'Available') {
      return res.status(400).json({
        success: false,
        message: `This resource is currently ${resource.availability.toLowerCase()} and cannot be requested.`,
      });
    }

    // Rule 3: Prevent duplicate active requests (Pending or Accepted) by the same requester
    const existingActiveRequest = await ExchangeRequest.findOne({
      resource: resourceId,
      requester: req.user._id,
      status: { $in: ['Pending', 'Accepted'] },
    });

    if (existingActiveRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active or pending request for this resource.',
      });
    }

    const newRequest = await ExchangeRequest.create({
      resource: resourceId,
      requester: req.user._id,
      owner: resource.owner._id,
      requestType: resource.type,
      message: message || '',
      borrowDurationDays: borrowDurationDays || 7,
      proposedExchangeItem: proposedExchangeItem || '',
      status: 'Pending',
    });

    // Notify resource owner
    await createNotification({
      recipient: resource.owner._id,
      type: 'NEW_REQUEST',
      title: `New ${resource.type} Request`,
      message: `${req.user.name} sent a ${resource.type.toLowerCase()} request for "${resource.title}".`,
      relatedResource: resource._id,
      relatedRequest: newRequest._id,
    });

    const populatedRequest = await ExchangeRequest.findById(newRequest._id)
      .populate('resource')
      .populate('requester', 'name college department academicYear profileImage')
      .populate('owner', 'name college department academicYear profileImage');

    return res.status(201).json({
      success: true,
      message: 'Request submitted successfully!',
      request: populatedRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get incoming requests for resources owned by current user
// @route   GET /api/requests/incoming
// @access  Private
const getIncomingRequests = async (req, res, next) => {
  try {
    const requests = await ExchangeRequest.find({ owner: req.user._id })
      .populate('resource')
      .populate('requester', 'name email college department academicYear profileImage')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get outgoing requests sent by current user
// @route   GET /api/requests/outgoing
// @access  Private
const getOutgoingRequests = async (req, res, next) => {
  try {
    const requests = await ExchangeRequest.find({ requester: req.user._id })
      .populate('resource')
      .populate('owner', 'name email college department academicYear profileImage')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get request details by ID
// @route   GET /api/requests/:id
// @access  Private (Participant or Admin only)
const getRequestById = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id)
      .populate('resource')
      .populate('requester', 'name email college department academicYear profileImage')
      .populate('owner', 'name email college department academicYear profileImage');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.',
      });
    }

    const isParticipant =
      request.requester._id.toString() === req.user._id.toString() ||
      request.owner._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isParticipant && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this request.',
      });
    }

    return res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update request status (Accept, Reject, Cancel)
// @route   PATCH /api/requests/:id/status
// @access  Private
const updateRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['Accepted', 'Rejected', 'Cancelled'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed statuses: ${allowedStatuses.join(', ')}`,
      });
    }

    const request = await ExchangeRequest.findById(req.params.id)
      .populate('resource')
      .populate('requester', 'name email')
      .populate('owner', 'name email');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.',
      });
    }

    const isOwner = request.owner._id.toString() === req.user._id.toString();
    const isRequester = request.requester._id.toString() === req.user._id.toString();

    // Permissions:
    // Only owner can Accept or Reject
    if ((status === 'Accepted' || status === 'Rejected') && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the resource owner may accept or reject this request.',
      });
    }

    // Only requester (or admin) can Cancel
    if (status === 'Cancelled' && !isRequester && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only the student who created the request can cancel it.',
      });
    }

    // Cannot change status if already terminal
    if (['Completed', 'Returned', 'Rejected', 'Cancelled'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition request from terminal status "${request.status}".`,
      });
    }

    request.status = status;

    // Handle resource state changes and date calculations
    if (status === 'Accepted') {
      const now = new Date();
      request.startDate = now;
      if (request.requestType === 'Borrow') {
        const days = request.borrowDurationDays || 7;
        request.dueDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
        await Resource.findByIdAndUpdate(request.resource._id, { availability: 'Borrowed' });
      } else {
        await Resource.findByIdAndUpdate(request.resource._id, { availability: 'Reserved' });
      }

      // Reject all other pending requests for the same resource
      await ExchangeRequest.updateMany(
        {
          resource: request.resource._id,
          _id: { $ne: request._id },
          status: 'Pending',
        },
        { status: 'Rejected' }
      );

      // Notify requester
      await createNotification({
        recipient: request.requester._id,
        type: 'REQUEST_ACCEPTED',
        title: 'Request Approved!',
        message: `${request.owner.name} accepted your request for "${request.resource.title}". Contact them to coordinate pickup!`,
        relatedResource: request.resource._id,
        relatedRequest: request._id,
      });
    } else if (status === 'Rejected') {
      // If resource was reserved for this, make it available again if needed
      await Resource.findByIdAndUpdate(request.resource._id, { availability: 'Available' });

      // Notify requester
      await createNotification({
        recipient: request.requester._id,
        type: 'REQUEST_REJECTED',
        title: 'Request Declined',
        message: `Your request for "${request.resource.title}" was declined by the owner.`,
        relatedResource: request.resource._id,
        relatedRequest: request._id,
      });
    } else if (status === 'Cancelled') {
      // Notify owner if was pending
      await createNotification({
        recipient: request.owner._id,
        type: 'REQUEST_CANCELLED',
        title: 'Request Cancelled',
        message: `${request.requester.name} cancelled their request for "${request.resource.title}".`,
        relatedResource: request.resource._id,
        relatedRequest: request._id,
      });
    }

    await request.save();

    return res.status(200).json({
      success: true,
      message: `Request status updated to ${status}.`,
      request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark borrowed item as returned
// @route   POST /api/requests/:id/return
// @access  Private (Owner or Requester)
const returnResource = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id)
      .populate('resource')
      .populate('requester', 'name')
      .populate('owner', 'name');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.',
      });
    }

    const isOwner = request.owner._id.toString() === req.user._id.toString();
    const isRequester = request.requester._id.toString() === req.user._id.toString();

    if (!isOwner && !isRequester && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only participants in this exchange can mark the item as returned.',
      });
    }

    if (request.status !== 'Accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only active accepted borrowings can be marked as returned.',
      });
    }

    request.status = 'Returned';
    request.returnedAt = new Date();
    await request.save();

    // Mark resource as Available again
    await Resource.findByIdAndUpdate(request.resource._id, { availability: 'Available' });

    // Notify the other participant
    const targetRecipient = isOwner ? request.requester._id : request.owner._id;
    await createNotification({
      recipient: targetRecipient,
      type: 'ITEM_RETURNED',
      title: 'Item Return Confirmed',
      message: `"${request.resource.title}" has been marked as returned! Thank you for sharing responsibly.`,
      relatedResource: request.resource._id,
      relatedRequest: request._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Item successfully marked as returned and resource is now available.',
      request,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark exchange / donation transaction as completed
// @route   POST /api/requests/:id/complete
// @access  Private (Owner or Requester)
const completeRequest = async (req, res, next) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id)
      .populate('resource')
      .populate('requester', 'name')
      .populate('owner', 'name');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found.',
      });
    }

    const isOwner = request.owner._id.toString() === req.user._id.toString();
    const isRequester = request.requester._id.toString() === req.user._id.toString();

    if (!isOwner && !isRequester && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only participants can confirm completion.',
      });
    }

    if (!['Accepted', 'Returned'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: 'Request must be Accepted or Returned before completing.',
      });
    }

    request.status = 'Completed';
    request.completedAt = new Date();
    await request.save();

    // If it was a permanent exchange or donation, mark resource as Completed/Unavailable
    if (request.requestType !== 'Borrow') {
      await Resource.findByIdAndUpdate(request.resource._id, { availability: 'Completed' });
    }

    const targetRecipient = isOwner ? request.requester._id : request.owner._id;
    await createNotification({
      recipient: targetRecipient,
      type: 'TRANSACTION_COMPLETED',
      title: 'Transaction Completed!',
      message: `The exchange for "${request.resource.title}" has been successfully completed. You can leave a review!`,
      relatedResource: request.resource._id,
      relatedRequest: request._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Transaction successfully completed!',
      request,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getIncomingRequests,
  getOutgoingRequests,
  getRequestById,
  updateRequestStatus,
  returnResource,
  completeRequest,
};
