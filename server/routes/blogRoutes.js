const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createBlog,
  getBlogs,
  getUserBlogs,
  getSingleBlog,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");

router.post("/", protect, createBlog);
router.get("/", getBlogs);
router.get("/me", protect, getUserBlogs);
router.get("/:id", getSingleBlog);
router.put("/:id", protect, updateBlog);
router.delete("/:id", protect, deleteBlog);

module.exports = router;
