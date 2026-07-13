const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
  signupUser,
  loginUser,
  getCurrentUser,
  updateUserProfile,
} = require("../controllers/authController");

router.post("/signup", signupUser);

router.post("/login", loginUser);

router.get("/me", protect, getCurrentUser);

router.put("/me", protect, updateUserProfile);

module.exports = router;
