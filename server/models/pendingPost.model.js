const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const { deleteByPublicId } = require("../config/cloudinary");

const pendingPostSchema = new Schema(
  {
    content: {
      type: String,
      trim: true,
    },
    fileUrl: {
      type: String,
      trim: true,
    },
    fileType: {
      type: String,
    },
    filePublicId: {
      type: String,
    },
    community: {
      type: Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending"],
      default: "pending",
    },
    confirmationToken: {
      type: String,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

pendingPostSchema.pre("remove", async function (next) {
  try {
    if (this.filePublicId) {
      await deleteByPublicId(this.filePublicId, this.fileType || "image");
    }
    next();
  } catch (error) {
    next(error);
  }
});

pendingPostSchema.pre("deleteMany", async function (next) {
  try {
    const pendingPosts = await this.model.find(this.getFilter());
    for (const post of pendingPosts) {
      if (post.filePublicId) {
        await deleteByPublicId(post.filePublicId, post.fileType || "image");
      }
    }
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model("PendingPost", pendingPostSchema);
