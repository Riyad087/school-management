const express = require(`express`);
const controller = require(`../controllers/academicController`);
const { authenticate, authorizePermission } = require(`../middleware/authMiddleware`);

const router = express.Router();
const resourceNames = [`academic-years`, `classes`, `sections`, `subjects`];
const forResource = (resource, handler) => (req, res, next) => {
    req.params.resource = resource;
    return handler(req, res, next);
};

router.use(authenticate);
resourceNames.forEach((resource) => {
    router.get(`/${resource}`, authorizePermission('academic.read'), forResource(resource, controller.list));
    router.post(`/${resource}`, authorizePermission('academic.write'), forResource(resource, controller.create));
    router.put(`/${resource}/:id`, authorizePermission('academic.write'), forResource(resource, controller.update));
    router.delete(`/${resource}/:id`, authorizePermission('academic.write'), forResource(resource, controller.remove));
});

module.exports = router;
