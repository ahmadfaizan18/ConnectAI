// Complete refreshToken function replacement
// This replaces lines 369-416 in the file

const User = require("../models/user.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Token = require("../models/token.model");

const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    const existingToken = await Token.findOne({
      refreshToken: { $eq: refreshToken },
    });

    if (!existingToken) {
      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    const existingUser = await User.findById(existingToken.user);
    if (!existingUser) {
      await existingToken.deleteOne();

      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    // Step 1: Cryptographic verification of refresh token signature using refresh secret
    let refreshPayload;
    try {
      refreshPayload = jwt.verify(
        existingToken.refreshToken,
        process.env.REFRESH_SECRET
      );
    } catch (err) {
      // Invalid signature - token tampered or from wrong system
      await existingToken.deleteOne();

      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    // Step 2: Check expiration
    const refreshTokenExpiresAt = refreshPayload.exp * 1000;
    if (Date.now() >= refreshTokenExpiresAt) {
      await existingToken.deleteOne();
      return res.status(401).json({
        message: "Expired refresh token",
      });
    }

    // Step 3: Verify refresh token's user ID matches the user from Token model lookup
    // This is the primary ownership check (not email comparison)
    // The refresh token payload uses 'id' field
    if (refreshPayload.id !== existingUser._id.toString()) {
      await existingToken.deleteOne();

      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    // Step 3.5: Build access token payload with ID only (email omitted for new tokens)
    const payload = {
      id: existingUser._id,
    };

    const accessToken = jwt.sign(payload, process.env.SECRET, { expiresIn: "6h" });

    res.status(200).json({
      accessToken,
      refreshToken: existingToken.refreshToken,
      accessTokenUpdatedAt: new Date().toLocaleString(),
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// Moderator profile route handler
const getModProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    res.status(200).json({
      user,
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

// User authentication functions

const isBcryptHash = (password) => /^\$2[abyx]/.test(password);

const signin = async (req, res) => {
  try {
    const { username, password } = req.body;
    // Sign in logic - look up user by username
    const existingUser = await User.findOne({ username });
    if (!existingUser) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // Backward-compatible password check:
    // 1. If stored password is bcrypt hash, use bcrypt.compare()
    // 2. If stored password is plaintext, compare directly
    // 3. On successful plaintext auth, replace with bcrypt hash
    let passwordValid = false;

    const isHash = isBcryptHash(existingUser.password);
    console.log("Signin: isBcryptHash result", isHash);
    console.log("Signin: stored password field present", !!existingUser.password);
    console.log("Signin: stored password field length", existingUser.password ? existingUser.password.length : 0);

    if (isHash) {
      // New: stored password is already hashed
      console.log("Signin: executing bcrypt comparison path");
      passwordValid = await bcrypt.compare(password, existingUser.password);
      console.log("Signin: bcrypt.compare result", passwordValid);
    } else {
      // Legacy: stored password is plaintext
      console.log("Signin: executing plaintext comparison path");
      passwordValid = password === existingUser.password;
      console.log("Signin: plaintext comparison result", passwordValid);
      // On successful authentication, migrate to bcrypt hash
      if (passwordValid) {
        try {
          const salt = await bcrypt.genSalt(10);
          existingUser.password = await bcrypt.hash(password, salt);
          await existingUser.save();
        } catch (err) {
          console.error("Password migration failed:", err);
          // Continue with login even if migration fails;
          // the user will be re-prompted on next attempt
        }
      }
    }

    if (!passwordValid) {
      console.log("Signin: password validation failed — returning 401");
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // Step 1: Generate access token
    const accessTokenPayload = { id: existingUser._id };
    const accessToken = jwt.sign(accessTokenPayload, process.env.SECRET, {
      expiresIn: "6h",
    });

    // Step 2: Generate refresh token
    const refreshTokenPayload = {
      id: existingUser._id,
    };
    const refreshToken = jwt.sign(
      refreshTokenPayload,
      process.env.REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // Step 3: Store refresh token in Token collection, replacing any existing record
    await Token.findOneAndDelete({ user: existingUser._id });
    const tokenRecord = new Token({
      user: existingUser._id,
      accessToken,
      refreshToken,
    });
    await tokenRecord.save();

    // Step 4: Return both tokens
    res.status(200).json({
      accessToken,
      refreshToken,
      accessTokenUpdatedAt: new Date().toLocaleString(),
    });
  } catch (err) {
    console.error("Signin error:", err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const logout = async (req, res) => {
  try {
    await Token.deleteOne({ user: req.user.id });
    res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    res.status(200).json({
      user,
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const updateInfo = async (req, res) => {
  try {
    const { name } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name },
      { new: true }
    ).select("-password");
    res.status(200).json({
      user,
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    // Forgot password logic
    res.status(200).json({
      message: "Password recovery email sent",
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    // Reset password logic
    res.status(200).json({
      message: "Password reset successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const addUser = async (req, res) => {
  try {
    const { username, password, name, avatar } = req.body;
    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }
    // Create new user
    const user = new User({
      username,
      password,
      name: name || "",
      avatar: avatar || null,
      role: "general",
    });
    await user.save();
    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = {
  refreshToken,
  getModProfile,
  signin,
  logout,
  getUser,
  updateInfo,
  forgotPassword,
  resetPassword,
  addUser,
};