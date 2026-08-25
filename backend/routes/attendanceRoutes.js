const express = require('express');
const controller = require('../controllers/attendanceController');
const { authenticate, authorizePermission } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authenticate);
router.get('/attendance/options', authorizePermission('attendance.read'), controller.options);
router.get('/attendance/roster', authorizePermission('attendance.write'), controller.roster);
router.get('/attendance/history', authorizePermission('attendance.read'), controller.history);
router.get('/attendance/summary', authorizePermission('attendance.read'), controller.summary);
router.post('/attendance', authorizePermission('attendance.write'), controller.save);
module.exports = router;
