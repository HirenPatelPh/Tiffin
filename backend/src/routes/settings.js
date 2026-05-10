const router = require('express').Router();
const ctrl = require('../controllers/settingsController');
const asyncHandler = require('../utils/asyncHandler');

router.get('/', asyncHandler(ctrl.getPublic));

module.exports = router;
