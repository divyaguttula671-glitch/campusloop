const Resource = require('../models/Resource');
const User = require('../models/User');
const { processUploadedFile } = require('../middleware/upload');

// @desc    Get all resources with search, filters, pagination
// @route   GET /api/resources
// @access  Public
const getResources = async (req, res, next) => {
  try {
    const {
      search,
      category,
      type,
      condition,
      availability,
      owner,
      department,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    // Availability filter - default shows Available if not specified otherwise
    if (availability && availability !== 'All') {
      query.availability = availability;
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Type filter (Borrow, Exchange, Donate)
    if (type && type !== 'All') {
      query.type = type;
    }

    // Condition filter
    if (condition && condition !== 'All') {
      query.condition = condition;
    }

    // Owner filter (e.g. for my listings)
    if (owner) {
      query.owner = owner;
    }

    // Department filter
    if (department && department !== 'All') {
      query.department = new RegExp(department, 'i');
    }

    // Search query (safe regex across title and description)
    if (search && search.trim() !== '') {
      const sanitized = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { title: { $regex: sanitized, $options: 'i' } },
        { description: { $regex: sanitized, $options: 'i' } },
      ];
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort === 'oldest') {
      sortOptions = { createdAt: 1 };
    } else if (sort === 'views') {
      sortOptions = { viewCount: -1 };
    } else if (sort === 'title_asc') {
      sortOptions = { title: 1 };
    } else if (sort === 'title_desc') {
      sortOptions = { title: -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const total = await Resource.countDocuments(query);
    const resources = await Resource.find(query)
      .populate('owner', 'name college department academicYear profileImage')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      count: resources.length,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
      currentPage: pageNum,
      resources,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single resource by ID
// @route   GET /api/resources/:id
// @access  Public
const getResourceById = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('owner', 'name college department academicYear profileImage createdAt');

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource listing not found.',
      });
    }

    // Increment view counter asynchronously
    Resource.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } }).exec();

    return res.status(200).json({
      success: true,
      resource,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new resource
// @route   POST /api/resources
// @access  Private (Student)
const createResource = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      type,
      condition,
      campusLocation,
      department,
      academicYear,
    } = req.body;

    const images = [];

    // Check if an image was uploaded via multipart/form-data
    if (req.file) {
      const imageUrl = await processUploadedFile(req.file, req);
      if (imageUrl) images.push(imageUrl);
    } else if (req.body.imageUrl && typeof req.body.imageUrl === 'string') {
      // Support pre-provided image URL or demo stock image
      images.push(req.body.imageUrl);
    }

    const resource = await Resource.create({
      title,
      description,
      category: category || 'Books',
      type: type || 'Borrow',
      condition: condition || 'Good',
      images,
      owner: req.user._id,
      availability: 'Available',
      campusLocation: campusLocation || 'Student Center / Main Library',
      department: department || req.user.department || 'All Departments',
      academicYear: academicYear || req.user.academicYear || 'Any Year',
    });

    const populatedResource = await Resource.findById(resource._id).populate(
      'owner',
      'name college department academicYear profileImage'
    );

    return res.status(201).json({
      success: true,
      message: 'Resource published successfully!',
      resource: populatedResource,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update resource listing
// @route   PATCH /api/resources/:id
// @access  Private (Owner or Admin)
const updateResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    // Authorization check: must be owner or admin
    const isOwner = resource.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this resource.',
      });
    }

    const updates = { ...req.body };

    // Handle new uploaded image if provided
    if (req.file) {
      const newImageUrl = await processUploadedFile(req.file, req);
      if (newImageUrl) {
        updates.images = [newImageUrl];
      }
    }

    // Don't allow changing owner via this route
    delete updates.owner;

    const updatedResource = await Resource.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('owner', 'name college department academicYear profileImage');

    return res.status(200).json({
      success: true,
      message: 'Resource updated successfully.',
      resource: updatedResource,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete resource listing
// @route   DELETE /api/resources/:id
// @access  Private (Owner or Admin)
const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    const isOwner = resource.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this resource.',
      });
    }

    await Resource.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Resource listing removed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle saving a resource for wishlist/bookmarking
// @route   POST /api/resources/:id/save
// @access  Private
const toggleSaveResource = async (req, res, next) => {
  try {
    const resourceId = req.params.id;
    const user = await User.findById(req.user._id);

    const isSaved = user.savedResources.some(
      (id) => id.toString() === resourceId.toString()
    );

    if (isSaved) {
      user.savedResources = user.savedResources.filter(
        (id) => id.toString() !== resourceId.toString()
      );
    } else {
      user.savedResources.push(resourceId);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      saved: !isSaved,
      message: !isSaved ? 'Resource saved to your bookmarks!' : 'Resource removed from bookmarks.',
      savedResources: user.savedResources,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  toggleSaveResource,
};
