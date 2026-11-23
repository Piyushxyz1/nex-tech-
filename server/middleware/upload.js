import multer from "multer";

const storage = multer.memoryStorage();

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    return cb(new Error("Only JPG, PNG and WEBP images are allowed."));
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 7, // 1 main image + up to 6 gallery images
  },
});

export const productUploadMiddleware = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "galleryImages", maxCount: 6 },
]);

export default upload;