const mongoose = require('mongoose');

const databaseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Database name is required'], trim: true, maxlength: 64 },
    // Lowercase copy of name, used for case-insensitive uniqueness per user
    nameKey: { type: String, required: true },
    description: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

databaseSchema.index({ userId: 1, nameKey: 1 }, { unique: true });

databaseSchema.pre('validate', function setNameKey(next) {
  if (this.name) this.nameKey = this.name.toLowerCase();
  next();
});

module.exports = mongoose.model('Database', databaseSchema);
