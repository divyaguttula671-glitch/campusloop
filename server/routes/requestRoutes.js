const express = require('express');
const router = express.Router();
const {
  createRequest,
  getIncomingRequests,
  getOutgoingRequests,
  getRequestById,
  updateRequestStatus,
  returnResource,
  completeRequest,
} = require('../controllers/requestController');
const { protect } = require('../middleware/auth');

router.use(protect); // All request actions require authentication

router.post('/', createRequest);
router.get('/incoming', getIncomingRequests);
router.get('/outgoing', getOutgoingRequests);
router.get('/:id', getRequestById);
router.patch('/:id/status', updateRequestStatus);
router.post('/:id/return', returnResource);
router.post('/:id/complete', completeRequest);

module.exports = router;
