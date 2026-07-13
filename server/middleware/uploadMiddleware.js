const multer = require("multer");

const path = require("path");

/* STORAGE */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Absolute path so uploads work no matter where the server is started from
    cb(null, path.join(__dirname, "..", "uploads"));
  },

  filename: function (req, file, cb) {
    cb(
      null,

      Date.now() + path.extname(file.originalname).toLowerCase(),
    );
  },
});

/* FILE FILTER */

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpg|jpeg|png|webp/;

  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );

  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    const error = new Error("Only JPG, PNG and WEBP images are allowed");
    error.status = 400;
    cb(error);
  }
};

/* UPLOAD */

const upload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

/* EXPORT */

module.exports = upload;
