const express = require('express');
const controller = require('../controllers/dashboardController');
const { authenticate, authorizePermission } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/dashboard/summary', authenticate, authorizePermission('dashboard.view'), controller.summary);

module.exports = router;
