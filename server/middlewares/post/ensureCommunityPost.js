const Post = require("../../models/post.model");

module.exports = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).select("postType").lean();
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }
    if (["text", "photo"].includes(post.postType)) {
      return res.status(403).json({
        message: "Interactions are not available for personal posts.",
      });
    }
    return next();
  } catch (error) {
    return res.status(400).json({ message: "Invalid post." });
  }
};
