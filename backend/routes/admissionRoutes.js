const express = require('express');
const controller = require('../controllers/admissionController');
const upload = require('../middleware/admissionUploadMiddleware');
const { authenticate, authorizePermission } = require('../middleware/authMiddleware');

const router = express.Router();
router.post('/admissions', upload.fields([{ name: 'photo', maxCount: 1 }, { name: 'documents', maxCount: 1 }]), controller.create);
router.get('/admissions/options', controller.options);
router.get('/admissions/settings', controller.settings);
router.use(authenticate);
router.put('/admissions/settings', authorizePermission('admissions.manage'), controller.updateSettings);
router.get('/admissions', authorizePermission('admissions.read'), controller.list);
router.get('/admissions/:id', authorizePermission('admissions.read'), controller.getOne);
router.put('/admissions/:id/approve', authorizePermission('admissions.manage'), controller.approve);
router.put('/admissions/:id/reject', authorizePermission('admissions.manage'), controller.reject);
module.exports = router;
