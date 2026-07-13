const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

/* UPLOAD IMAGE */

router.post(
  "/",

  protect,

  upload.single("image"),

  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        message: "No image file provided",
      });
    }

    // Build the URL from the request so it works on any host, not just localhost
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    res.status(200).json({
      message: "Image Uploaded 🚀",

      imageUrl,
    });
  },
);

/* EXPORT */

module.exports = router;
