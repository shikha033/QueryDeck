const mongoose = require('mongoose');

// itemId is a String so it can hold both ObjectIds (queries, custom templates)
// and built-in template ids like "builtin-employee-report".
const favoriteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    itemType: { type: String, enum: ['query', 'template'], required: true },
    itemId: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

favoriteSchema.index({ userId: 1, itemType: 1, itemId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
