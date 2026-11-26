// Complete refreshToken function replacement
// This replaces lines 369-416 in the file

const User = require("../models/user.model");
const Post = require("../models/post.model");
const Community = require("../models/community.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Token = require("../models/token.model");
const dayjs = require("dayjs");
const relativeTime = require("dayjs/plugin/relativeTime");

dayjs.extend(relativeTime);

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
    const { username: submittedUsername, password } = req.body || {};
    const username =
      typeof submittedUsername === "string"
        ? submittedUsername.trim().toLowerCase()
        : "";

    if (!username || typeof password !== "string" || !password) {
      return res.status(400).json({
        message: "Username and password are required",
      });
    }

    const existingUser = await User.findOne({ username });
    if (!existingUser) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // Accept legacy plaintext passwords once and migrate them to bcrypt.
    let passwordValid = false;

    if (isBcryptHash(existingUser.password)) {
      passwordValid = await bcrypt.compare(password, existingUser.password);
    } else {
      passwordValid = password === existingUser.password;
      // On successful authentication, migrate to bcrypt hash
      if (passwordValid) {
        try {
          const hashedPassword = await bcrypt.hash(password, 10);
          await User.updateOne(
            { _id: existingUser._id },
            { $set: { password: hashedPassword } }
          );
        } catch (migrationError) {
          console.error("Password migration failed:", migrationError);
        }
      }
    }

    if (!passwordValid) {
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

    const user = existingUser.toObject();
    delete user.password;

    res.status(200).json({
      user,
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
    const userId = req.userId;
    if (req.params.id !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const user = await User.findById(userId)
      .select("-password -email")
      .lean();
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const [posts, totalCommunities, postCommunityIds] = await Promise.all([
      Post.find({ user: userId })
        .sort({ createdAt: -1 })
        .populate("user", "name avatar username")
        .populate("community", "name members")
        .lean(),
      Community.countDocuments({ members: userId }),
      Post.distinct("community", {
        user: userId,
        community: { $exists: true, $ne: null },
      }),
    ]);

    const formattedPosts = posts.map((post) => {
      const community = post.community;
      const isMember = Boolean(
        community?.members?.some(
          (memberId) => String(memberId) === String(userId)
        )
      );

      return {
        ...post,
        createdAt: dayjs(post.createdAt).fromNow(),
        community: community
          ? { _id: community._id, name: community.name }
          : { name: "Space unavailable" },
        isMember,
      };
    });

    res.status(200).json({
      user: {
        ...user,
        duration: dayjs(user.createdAt).fromNow(true),
        totalPosts: posts.length,
        totalCommunities,
        totalPostCommunities: postCommunityIds.length,
        posts: formattedPosts,
      },
    });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({
      message: "Internal server error",
    });
  }
};

const updateInfo = async (req, res) => {
  try {
    if (req.params.id !== String(req.userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const allowedFields = ["name", "bio", "location", "interests"];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            message: `${field} must be a string`,
          });
        }
        updates[field] = req.body[field].trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No profile fields to update" });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .select("-password -email")
      .lean();
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      user,
    });
  } catch (err) {
    console.error("Profile update error:", err);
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
    const { username, password, name, avatar } = req.body || {};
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
      avatar: req.fileUrl || (avatar && avatar !== "null" ? avatar : null),
      avatarPublicId: req.filePublicId,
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
    console.error("Signup error:", err);
    if (err.code === 11000) {
      const duplicateField = Object.keys(err.keyPattern || {})[0];
      const fieldName = duplicateField === "username" ? "Username" : "Account";
      return res.status(409).json({
        errors: [`${fieldName} is already in use`],
      });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({
        errors: Object.values(err.errors).map((validationError) => validationError.message),
      });
    }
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
