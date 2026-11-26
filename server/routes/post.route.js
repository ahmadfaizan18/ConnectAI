const router = require("express").Router();
const passport = require("passport");

const {
  getPublicPosts,
  getPosts,
  getPost,
  createPost,
  createPersonalPost,
  confirmPost,
  rejectPost,
  deletePost,
  getCommunityPosts,
  getFollowingUsersPosts,
  likePost,
  unlikePost,
  addComment,
  savePost,
  unsavePost,
  getSavedPosts,
  clearPendingPosts,
} = require("../controllers/post.controller");
const {
  postValidator,
  commentValidator,
  validatorHandler,
} = require("../middlewares/post/userInputValidator");
const {
  createPostLimiter,
  likeSaveLimiter,
  commentLimiter,
} = require("../middlewares/limiter/limiter");

const postConfirmation = require("../middlewares/post/postConfirmation");
const analyzeContent = require("../services/analyzeContent");
const processPost = require("../services/processPost");
const fileUpload = require("../middlewares/post/fileUpload");
const personalPostUpload = require("../middlewares/post/personalPostUpload");
const uploadPersonalPostPhoto = require("../middlewares/post/uploadPersonalPostPhoto");
const ensureCommunityPost = require("../middlewares/post/ensureCommunityPost");
const decodeToken = require("../middlewares/auth/decodeToken");

const requireAuth = passport.authenticate("jwt", { session: false }, null);

router.use(requireAuth, decodeToken);

router.get("/community/:communityId", getCommunityPosts);
router.get("/saved", getSavedPosts);
router.get("/:publicUserId/userPosts", getPublicPosts);
router.get("/:id/following", getFollowingUsersPosts);
router.get("/:id", getPost);
router.get("/", getPosts);

router.post("/confirm/:confirmationToken", confirmPost);
router.post("/reject/:confirmationToken", rejectPost);

router.post(
  "/personal",
  createPostLimiter,
  personalPostUpload,
  analyzeContent,
  uploadPersonalPostPhoto,
  createPersonalPost
);

router.post(
  "/:id/comment",
  commentLimiter,
  ensureCommunityPost,
  commentValidator,
  validatorHandler,
  analyzeContent,
  addComment
);

router.post(
  "/",
  createPostLimiter,
  fileUpload,
  postValidator,
  validatorHandler,
  analyzeContent,
  processPost,
  postConfirmation,
  createPost
);

router.delete("/pending", clearPendingPosts);
router.delete("/:id", deletePost);

router.use(likeSaveLimiter);

router.patch("/:id/save", ensureCommunityPost, savePost);
router.patch("/:id/unsave", ensureCommunityPost, unsavePost);
router.patch("/:id/like", ensureCommunityPost, likePost);
router.patch("/:id/unlike", ensureCommunityPost, unlikePost);

module.exports = router;
