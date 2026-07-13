const mongoose = require("mongoose");

const Blog = require("../models/Blog");

/* An invalid ObjectId in the URL should be a 404, not a server crash */

const isValidId = (id) => mongoose.isValidObjectId(id);

/* CREATE BLOG */

const createBlog = async (req, res) => {
  try {
    const { title, content, category, image } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    const blog = await Blog.create({
      title,

      content,

      category,

      image,

      author: req.user._id,
    });

    res.status(201).json({
      message: "Blog Created 🚀",

      blog,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* GET ALL BLOGS */

const getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate("author", "name email profilePic")
      .sort({
        createdAt: -1,
      });

    res.status(200).json(blogs);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* GET USER BLOGS */

const getUserBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id })
      .populate("author", "name email profilePic")
      .sort({ createdAt: -1 });

    res.status(200).json(blogs);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
};

/* GET SINGLE BLOG */

const getSingleBlog = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    const blog = await Blog.findById(req.params.id).populate(
      "author",
      "name email profilePic",
    );

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    res.status(200).json(blog);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* UPDATE BLOG */

const updateBlog = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    /* CHECK OWNER */

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    /* UPDATE — only allow editable fields, never author */

    const { title, content, category, image } = req.body;

    const updates = {};

    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (category !== undefined) updates.category = category;
    if (image !== undefined) updates.image = image;

    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,

      updates,

      {
        new: true,
        runValidators: true,
      },
    );

    res.status(200).json({
      message: "Blog Updated ✅",

      updatedBlog,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* DELETE BLOG */

const deleteBlog = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    /* CHECK OWNER */

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    await blog.deleteOne();

    res.status(200).json({
      message: "Blog Deleted 🗑️",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* EXPORT */

module.exports = {
  createBlog,

  getBlogs,

  getUserBlogs,

  getSingleBlog,

  updateBlog,

  deleteBlog,
};
