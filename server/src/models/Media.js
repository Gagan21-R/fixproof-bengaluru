const mongoose = require('mongoose');

// Photos are stored inside MongoDB so the app deploys as a single service
// with no external object storage. Upload size is capped at 3 MB.
const mediaSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Media', mediaSchema);
