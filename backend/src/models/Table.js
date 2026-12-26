const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    databaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Database', required: true, index: true },
    name: { type: String, required: [true, 'Table name is required'], trim: true, maxlength: 64 },
    nameKey: { type: String, required: true },
    description: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

tableSchema.index({ databaseId: 1, nameKey: 1 }, { unique: true });

tableSchema.pre('validate', function setNameKey(next) {
  if (this.name) this.nameKey = this.name.toLowerCase();
  next();
});

module.exports = mongoose.model('Table', tableSchema);
