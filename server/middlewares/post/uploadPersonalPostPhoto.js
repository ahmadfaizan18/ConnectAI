const { uploadFromBuffer } = require("../../config/cloudinary");

module.exports = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const result = await uploadFromBuffer(req.file.buffer, {
      folder: "posts",
      resourceType: "image",
    });
    req.fileUrl = result.secure_url;
    req.filePublicId = result.public_id;
    req.fileType = "image";
    return next();
  } catch (error) {
    return res.status(500).json({ message: "Could not upload this photo." });
  }
};
