const Community = require("../models/community.model");
const User = require("../models/user.model");
const Post = require("../models/post.model");

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sortUsersByRelevance = (users, query) => {
  const lowerQuery = query.toLowerCase();
  const rank = (user) => {
    const username = (user.username || "").toLowerCase();
    const name = (user.name || "").toLowerCase();
    if (username.startsWith(lowerQuery)) return 0;
    if (name.startsWith(lowerQuery)) return 1;
    return 2;
  };
  return users.sort((a, b) => rank(a) - rank(b));
};

const search = async (req, res) => {
  try {
    const searchQuery = req.query.q;
    const normalizedQuery = (searchQuery || "").trim().replace(/^@/, "");
    const userId = req.userId;
    const communities = await Community.find({ members: userId }).distinct(
      "_id"
    );

    const regex = new RegExp(escapeRegex(normalizedQuery), "i");

    const [users, posts, joinedCommunity, community] = await Promise.all([
      User.find({
        $or: [{ name: regex }, { username: regex }],
      })
        .select("_id name username avatar")
        .limit(8)
        .lean()
        .then((results) => sortUsersByRelevance(results, normalizedQuery)),
      Post.find({
        community: { $in: communities },
        $text: { $search: normalizedQuery },
      })
        .select("_id content")
        .populate("user", "name avatar username")
        .populate("community", "name")
        .lean()
        .exec(),
      Community.findOne({
        $text: { $search: normalizedQuery },
        members: { $in: userId },
      }).select("_id name description banner members"),
      Community.findOne({
        $text: { $search: normalizedQuery },
        members: { $nin: userId },
      }).select("_id name description banner members"),
    ]);

    posts.forEach((post) => {
      if (post.content.length > 30) {
        post.content = post.content.substring(0, 30) + "...";
      }
    });

    res.status(200).json({ posts, users, community, joinedCommunity });
  } catch (error) {
    res.status(500).json({ message: "An error occurred" });
  }
};

module.exports = search;
