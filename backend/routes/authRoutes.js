const express = require("express");
const { changePassword, login, me } = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
router.post("/login", login);
router.get("/me", authenticate, me);
router.post("/change-password", authenticate, changePassword);

module.exports = router;
