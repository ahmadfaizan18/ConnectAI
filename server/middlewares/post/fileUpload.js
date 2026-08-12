const multer = require("multer");
const { uploadFromBuffer } = require("../../config/cloudinary");

function fileUpload(req, res, next) {
  const storage = multer.memoryStorage();

  const upload = multer({
    storage: storage,
    limits: {
      fileSize: 50 * 1024 * 1024,
    },
    fileFilter: (req, file, cb) => {
      if (
        file.mimetype.startsWith("image/") ||
        file.mimetype.startsWith("video/")
      ) {
        cb(null, true);
      } else {
        cb(null, false);
      }
    },
  });

  upload.any()(req, res, async (err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Error uploading file",
        error: err.message,
      });
    }

    if (!req.files || req.files.length === 0) {
      return next();
    }

    const file = req.files[0];
    try {
      const result = await uploadFromBuffer(file.buffer, {
        folder: "posts",
      });
      req.file = file;
      req.fileUrl = result.secure_url;
      req.filePublicId = result.public_id;
      req.fileType = file.mimetype.split("/")[0];
      next();
    } catch (uploadError) {
      return res.status(500).json({
        success: false,
        message: "Error uploading file",
        error: uploadError.message,
      });
    }
  });
}

module.exports = fileUpload;
