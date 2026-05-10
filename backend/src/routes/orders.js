const router = require('express').Router();
const ctrl = require('../controllers/orderController');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.post('/', requireAuth, asyncHandler(ctrl.placeOrder));
router.get('/', requireAuth, asyncHandler(ctrl.myOrders));
router.get('/:id', requireAuth, asyncHandler(ctrl.getOrder));
router.patch('/:id/cancel', requireAuth, asyncHandler(ctrl.cancelOrder));
router.patch('/:id/status', requireAuth, requireAdmin, asyncHandler(ctrl.updateStatus));

module.exports = router;
