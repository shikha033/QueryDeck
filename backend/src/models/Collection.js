const mongoose = require('mongoose');

const COLLECTION_COLORS = ['sage', 'ocean', 'ember', 'violet', 'rose'];

const collectionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Collection name is required'], trim: true, maxlength: 40 },
    nameKey: { type: String, required: true },
    color: { type: String, enum: COLLECTION_COLORS, default: 'sage' },
  },
  { timestamps: true }
);

collectionSchema.index({ userId: 1, nameKey: 1 }, { unique: true });

collectionSchema.pre('validate', function setNameKey(next) {
  if (this.name) this.nameKey = this.name.toLowerCase();
  next();
});

module.exports = mongoose.model('Collection', collectionSchema);
module.exports.COLLECTION_COLORS = COLLECTION_COLORS;
