const express = require('express');
const router = express.Router();
const {
  getResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  toggleSaveResource,
} = require('../controllers/resourceController');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { validateResource } = require('../middleware/validate');

router.get('/', optionalAuth, getResources);
router.get('/:id', optionalAuth, getResourceById);
router.post('/', protect, upload.single('image'), validateResource, createResource);
router.patch('/:id', protect, upload.single('image'), updateResource);
router.delete('/:id', protect, deleteResource);
router.post('/:id/save', protect, toggleSaveResource);

module.exports = router;
