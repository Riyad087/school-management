const express = require(`express`);
const controller = require(`../controllers/teacherController`);
const upload = require(`../middleware/uploadMiddleware`);
const { authenticate, authorizePermission } = require(`../middleware/authMiddleware`);

const router = express.Router();
router.use(authenticate);
router.get(`/teachers`, authorizePermission('teachers.read'), controller.list);
router.get(`/teachers/:id`, authorizePermission('teachers.read'), controller.getOne);
router.post(`/teachers`, authorizePermission('teachers.write'), upload.single(`photo`), controller.create);
router.put(`/teachers/:id`, authorizePermission('teachers.write'), upload.single(`photo`), controller.update);
router.delete(`/teachers/:id`, authorizePermission('teachers.write'), controller.remove);
router.get(`/teacher-assignments`, authorizePermission('teachers.read'), controller.listAssignments);
router.post(`/teacher-assignments`, authorizePermission('teachers.assign'), controller.createAssignment);
router.delete(`/teacher-assignments/:id`, authorizePermission('teachers.assign'), controller.removeAssignment);

module.exports = router;
