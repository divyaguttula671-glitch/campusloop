const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema(
  {
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: [true, 'Resource reference is required'],
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester reference is required'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner reference is required'],
    },
    requestType: {
      type: String,
      enum: ['Borrow', 'Exchange', 'Donate'],
      required: [true, 'Request type is required'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Cancelled', 'Completed', 'Returned'],
      default: 'Pending',
    },
    proposedExchangeItem: {
      type: String,
      trim: true,
      default: '',
    },
    borrowDurationDays: {
      type: Number,
      min: 1,
      max: 180,
      default: 7,
    },
    startDate: {
      type: Date,
    },
    dueDate: {
      type: Date,
    },
    returnedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

exchangeRequestSchema.index({ resource: 1, requester: 1 });
exchangeRequestSchema.index({ owner: 1, status: 1 });
exchangeRequestSchema.index({ requester: 1, status: 1 });

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
