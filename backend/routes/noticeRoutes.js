const express = require('express');
const controller = require('../controllers/noticeController');
const { authenticate, authorizePermission } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/public/notices', controller.publicList);
router.use(authenticate);
router.get('/notices', authorizePermission('notices.read'), controller.list);
router.get('/notices/:id', authorizePermission('notices.read'), controller.getOne);
router.post('/notices', authorizePermission('notices.manage'), controller.create);
router.put('/notices/:id', authorizePermission('notices.manage'), controller.update);
router.delete('/notices/:id', authorizePermission('notices.manage'), controller.remove);
module.exports = router;
