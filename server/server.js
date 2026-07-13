const express = require("express");

const cors = require("cors");

const path = require("path");

const fs = require("fs");

const multer = require("multer");

const dotenv = require("dotenv");

/* IMPORT DB */

const connectDB = require("./config/db");

/* ROUTES */

const authRoutes = require("./routes/authRoutes");

const blogRoutes = require("./routes/blogRoutes");

const uploadRoute = require("./routes/uploadRoutes");

/* CONFIG */

dotenv.config();

/* APP */

const app = express();

/* DATABASE */

connectDB();

/* ENSURE UPLOADS FOLDER EXISTS */

const uploadsDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/* MIDDLEWARE */

app.use(cors());

app.use(express.json());

app.use("/uploads", express.static(uploadsDir));

/* ROUTES */

app.use("/api/auth", authRoutes);

app.use("/api/blogs", blogRoutes);

app.use("/api/upload", uploadRoute);

/* TEST ROUTE */

app.get("/", (req, res) => {
  res.send("API Running 🚀");
});

/* ERROR HANDLER — return JSON for upload/other errors instead of HTML */

app.use((err, req, res, next) => {
  console.log(err);

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image is too large. Maximum size is 5MB."
        : err.message;

    return res.status(400).json({ message });
  }

  res.status(err.status || 500).json({
    message: err.message || "Server Error",
  });
});

/* PORT */

const PORT = process.env.PORT || 5000;

/* SERVER */

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
