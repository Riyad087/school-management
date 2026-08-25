const express = require('express');
const controller = require('../controllers/certificateController');
const { authenticate, authorizePermission } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/certificates/verify/:number', controller.verify);
router.use(authenticate);
router.get('/certificates/types', authorizePermission('certificates.issue'), controller.types);
router.get('/certificates', authorizePermission('certificates.read'), controller.list);
router.get('/certificates/:id', authorizePermission('certificates.read'), controller.getOne);
router.post('/certificates', authorizePermission('certificates.issue'), controller.create);
router.delete('/certificates/:id', authorizePermission('certificates.delete'), controller.remove);
module.exports = router;
