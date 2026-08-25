const express = require('express');
const controller = require('../controllers/userController');
const { authenticate, authorizePermission } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authenticate, authorizePermission('users.manage'));
router.get('/users/options', controller.options);
router.get('/users', controller.list);
router.post('/users', controller.create);
router.patch('/users/:id/status', controller.updateStatus);
router.patch('/users/:id/password', controller.resetPassword);
router.delete('/users/:id', controller.remove);
module.exports = router;
