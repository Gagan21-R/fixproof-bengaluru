const multer = require('multer');
const { HttpError } = require('../utils/http');

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

// Memory storage: the buffer goes straight into the Media collection.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, cb) {
    if (!ALLOWED.includes(file.mimetype)) return cb(new HttpError(400, 'Photo must be JPG, PNG or WEBP.'));
    cb(null, true);
  },
});

module.exports = { upload };
