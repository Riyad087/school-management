const express = require('express');
const controller = require('../controllers/studentController');
const upload = require('../middleware/uploadMiddleware');
const csvUpload = require('../middleware/csvUploadMiddleware');
const { authenticate, authorizePermission } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authenticate);
router.get('/students/export', authorizePermission('students.export'), controller.exportCsv);
router.post('/students/import', authorizePermission('students.import'), csvUpload.single('file'), controller.importCsv);
router.post('/student-promotions', authorizePermission('students.promote'), controller.promote);
router.get('/students', authorizePermission('students.read'), controller.list);
router.get('/students/me', authorizePermission('students.read'), controller.getMe);
router.get('/students/:id', authorizePermission('students.read'), controller.getOne);
const studentUploads = upload.fields([{ name: 'photo', maxCount: 1 }, { name: 'birth_certificate', maxCount: 1 }, { name: 'father_nid_card', maxCount: 1 }, { name: 'mother_nid_card', maxCount: 1 }]);
router.post('/students', authorizePermission('students.write'), studentUploads, controller.create);
router.put('/students/:id', authorizePermission('students.write'), studentUploads, controller.update);
router.delete('/students/:id', authorizePermission('students.delete'), controller.remove);
module.exports = router;
