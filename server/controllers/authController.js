const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const User = require("../models/User");

/* HELPERS */

const generateToken = (userId) => {
  return jwt.sign(
    {
      id: userId,
    },

    process.env.JWT_SECRET,

    {
      expiresIn: "7d",
    },
  );
};

const formatUser = (user) => ({
  _id: user._id,

  id: user._id,

  name: user.name,

  email: user.email,

  profilePic: user.profilePic,

  coverPic: user.coverPic,
});

/* SIGNUP */

const signupUser = async (req, res) => {
  try {
    let { name, email, password } = req.body;

    /* VALIDATE INPUT */

    name = typeof name === "string" ? name.trim() : "";
    email = typeof email === "string" ? email.trim().toLowerCase() : "";
    password = typeof password === "string" ? password : "";

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    /* CHECK USER */

    const userExists = await User.findOne({
      email,
    });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    /* HASH PASSWORD */

    const salt = await bcrypt.genSalt(10);

    const hashedPassword = await bcrypt.hash(password, salt);

    /* CREATE USER */

    const user = await User.create({
      name,

      email,

      password: hashedPassword,
    });

    /* RESPONSE */

    res.status(201).json({
      message: "Signup Successful 🚀",

      token: generateToken(user._id),

      user: formatUser(user),
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* LOGIN */

const loginUser = async (req, res) => {
  try {
    let { email, password } = req.body;

    email = typeof email === "string" ? email.trim().toLowerCase() : "";
    password = typeof password === "string" ? password : "";

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    /* FIND USER */

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid Credentials",
      });
    }

    /* COMPARE PASSWORD */

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Credentials",
      });
    }

    /* RESPONSE */

    res.status(200).json({
      message: "Login Successful 🚀",

      token: generateToken(user._id),

      user: formatUser(user),
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const { name, email, profilePic, coverPic } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (email && email.trim().toLowerCase() !== user.email) {
      const normalizedEmail = email.trim().toLowerCase();
      const emailExists = await User.findOne({ email: normalizedEmail });
      if (emailExists) {
        return res.status(400).json({
          message: "Email is already in use",
        });
      }
      user.email = normalizedEmail;
    }

    if (name && name.trim()) {
      user.name = name.trim();
    }

    if (profilePic !== undefined) {
      user.profilePic = profilePic;
    }

    if (coverPic !== undefined) {
      user.coverPic = coverPic;
    }

    await user.save();

    /* Never send the password hash back to the client */

    res.status(200).json(formatUser(user));
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

/* EXPORT */

module.exports = {
  signupUser,

  loginUser,
  getCurrentUser,
  updateUserProfile,
};
