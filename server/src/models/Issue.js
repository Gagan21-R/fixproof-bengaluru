const mongoose = require('mongoose');
const { CATEGORIES, STATUSES, WARD_NAMES } = require('../config/constants');

const timelineSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['status', 'escalation', 'assign', 'note'], default: 'status' },
    status: { type: String },
    code: { type: String }, // translation key for the event text (client renders it per language)
    params: { type: mongoose.Schema.Types.Mixed, default: undefined },
    note: { type: String, maxlength: 500 },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    byName: { type: String, default: 'SYSTEM' },
    byRole: { type: String, default: 'system' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true }, // human-friendly id, e.g. FP-1042
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    category: { type: String, enum: Object.keys(CATEGORIES), required: true },
    severity: { type: Number, min: 1, max: 5, required: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    landmark: { type: String, trim: true, maxlength: 140, default: '' },
    ward: { type: String, enum: WARD_NAMES, required: true },
    photo: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },

    status: { type: String, enum: STATUSES, default: 'reported' },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    slaDueAt: { type: Date, required: true },
    escalated: { type: Boolean, default: false },
    reopenCount: { type: Number, default: 0 },

    resolutionPhoto: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    resolutionNote: { type: String, maxlength: 500, default: '' },
    resolvedAt: { type: Date, default: null },
    verifiedAt: { type: Date, default: null },

    timeline: [timelineSchema],

    // Optional translations of the text fields, e.g. { hi: { title, landmark, description }, kn: {...} }
    i18n: { type: mongoose.Schema.Types.Mixed, default: undefined },
  },
  { timestamps: true }
);

issueSchema.index({ location: '2dsphere' });
issueSchema.index({ ward: 1, status: 1 });
issueSchema.index({ status: 1, slaDueAt: 1 });

issueSchema.virtual('upvoteCount').get(function upvoteCount() {
  return this.upvotes ? this.upvotes.length : 0;
});

issueSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    delete ret.__v;
    delete ret.id;
    return ret;
  },
});

module.exports = mongoose.model('Issue', issueSchema);
