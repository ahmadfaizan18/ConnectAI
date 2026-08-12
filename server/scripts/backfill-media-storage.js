require("dotenv").config();
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const User = require("../models/user.model");
const Post = require("../models/post.model");
const PendingPost = require("../models/pendingPost.model");

const CLOUDINARY_URL_PREFIX = "https://res.cloudinary.com/";
const DEFAULT_AVATAR =
  "https://raw.githubusercontent.com/nz-m/public-files/main/dp.jpg";

mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    backfillMediaStorage();
  })
  .catch((error) => {
    console.log("Error connecting to MongoDB:", error.message);
  });

async function backfillMediaStorage() {
  try {
    const nonCloudinaryUserFilter = {
      avatar: { $exists: true, $ne: null, $not: new RegExp(`^${escapeRegex(CLOUDINARY_URL_PREFIX)}`) },
    };
    const userResult = await User.updateMany(nonCloudinaryUserFilter, {
      $set: { avatar: DEFAULT_AVATAR },
      $unset: { avatarPublicId: "" },
    });

    const nonCloudinaryFileFilter = {
      fileUrl: { $exists: true, $ne: null, $not: new RegExp(`^${escapeRegex(CLOUDINARY_URL_PREFIX)}`) },
    };
    const postResult = await Post.updateMany(nonCloudinaryFileFilter, {
      $set: { fileUrl: null, fileType: null },
      $unset: { filePublicId: "" },
    });
    const pendingPostResult = await PendingPost.updateMany(nonCloudinaryFileFilter, {
      $set: { fileUrl: null, fileType: null },
      $unset: { filePublicId: "" },
    });

    console.log(`Users reset to default avatar: ${userResult.modifiedCount}`);
    console.log(`Posts with media URL cleared: ${postResult.modifiedCount}`);
    console.log(
      `Pending posts with media URL cleared: ${pendingPostResult.modifiedCount}`
    );
    console.log(
      "Note: files referenced by old local/Render URLs were never deployed to production and cannot be recovered."
    );
  } catch (error) {
    console.log("Error during backfill:", error.message);
  } finally {
    mongoose.connection.close();
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}