const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Books', 'Notes', 'Electronics', 'Stationery', 'Lab Equipment', 'Other'],
      default: 'Books',
    },
    type: {
      type: String,
      required: [true, 'Exchange type is required'],
      enum: ['Borrow', 'Exchange', 'Donate'],
      default: 'Borrow',
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      enum: ['New', 'Like New', 'Good', 'Fair'],
      default: 'Good',
    },
    images: {
      type: [String],
      default: [],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Resource must belong to an owner'],
    },
    availability: {
      type: String,
      enum: ['Available', 'Reserved', 'Borrowed', 'Completed', 'Unavailable'],
      default: 'Available',
    },
    campusLocation: {
      type: String,
      trim: true,
      default: 'On-campus / Student Center',
    },
    department: {
      type: String,
      trim: true,
      default: 'All Departments',
    },
    academicYear: {
      type: String,
      trim: true,
      default: 'Any Year',
    },
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Search indexes
resourceSchema.index({ title: 'text', description: 'text' });
resourceSchema.index({ category: 1, availability: 1 });
resourceSchema.index({ type: 1 });
resourceSchema.index({ owner: 1 });
resourceSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Resource', resourceSchema);
