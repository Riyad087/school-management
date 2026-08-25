const express = require('express');
const controller = require('../controllers/settingsController');
const { authenticate, authorizePermission } = require('../middleware/authMiddleware');
const logoUpload = require('../middleware/settingsLogoUploadMiddleware');
const homepageUpload = require('../middleware/homepageUploadMiddleware');

const router = express.Router();
router.get('/public/settings', controller.getPublic);
router.get('/public/homepage', controller.getPublicHomepage);
router.use(authenticate);
router.get('/settings', authorizePermission('settings.read'), controller.get);
router.put('/settings', authorizePermission('settings.manage'), logoUpload.single('logo'), controller.update);
router.get('/homepage-settings', authorizePermission('settings.read'), controller.getHomepage);
router.put('/homepage-settings', authorizePermission('settings.manage'), homepageUpload.fields([
    { name: 'hero_image', maxCount: 1 }, { name: 'intro_image', maxCount: 1 }, { name: 'history_image', maxCount: 1 },
    { name: 'principal_photo', maxCount: 1 }, { name: 'chairman_photo', maxCount: 1 }, { name: 'social_image', maxCount: 1 },
]), controller.updateHomepage);
module.exports = router;
