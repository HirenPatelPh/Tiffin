const router = require('express').Router();
const adminCtrl = require('../controllers/adminController');
const settingsCtrl = require('../controllers/settingsController');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.use(requireAuth, requireAdmin);

router.get('/dashboard', asyncHandler(adminCtrl.dashboard));
router.get('/orders', asyncHandler(adminCtrl.listOrders));
router.get('/orders/export', asyncHandler(adminCtrl.exportOrdersCsv));
router.get('/customers', asyncHandler(adminCtrl.listCustomers));
router.patch('/customers/:id/toggle', asyncHandler(adminCtrl.toggleCustomerActive));
router.get('/reports', asyncHandler(adminCtrl.reports));

// Settings
router.get('/settings', asyncHandler(settingsCtrl.getAdmin));
router.patch('/settings', asyncHandler(settingsCtrl.update));
router.post('/settings/logo', upload.single('logo'), asyncHandler(settingsCtrl.uploadLogo));

// Generic image upload for menu items
router.post('/uploads/image', upload.single('image'), asyncHandler(settingsCtrl.uploadImage));

module.exports = router;
