const router = require('express').Router();
const ctrl = require('../controllers/menuController');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/auth');

// Public
router.get('/today', asyncHandler(ctrl.getToday));
router.get('/', optionalAuth, asyncHandler(ctrl.getByDate));

// Admin
router.post('/', requireAuth, requireAdmin, asyncHandler(ctrl.createItem));
router.patch('/items/:id', requireAuth, requireAdmin, asyncHandler(ctrl.updateItem));
router.delete('/items/:id', requireAuth, requireAdmin, asyncHandler(ctrl.deleteItem));
router.delete('/items/:id/hard', requireAuth, requireAdmin, asyncHandler(ctrl.hardDeleteItem));
router.patch('/:id/publish', requireAuth, requireAdmin, asyncHandler(ctrl.publishMenu));
router.post('/copy', requireAuth, requireAdmin, asyncHandler(ctrl.copyFromDate));

module.exports = router;
