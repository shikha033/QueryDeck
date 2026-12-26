const mongoose = require('mongoose');
const { DATA_TYPES } = require('../utils/schema');

const columnSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    databaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Database', required: true, index: true },
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true, index: true },
    name: { type: String, required: [true, 'Column name is required'], trim: true, maxlength: 64 },
    nameKey: { type: String, required: true },
    dataType: {
      type: String,
      enum: { values: DATA_TYPES, message: 'Choose a valid data type' },
      default: 'string',
    },
    required: { type: Boolean, default: false },
    isPrimaryKey: { type: Boolean, default: false },
    isForeignKey: { type: Boolean, default: false },
    // Set only when isForeignKey is true
    referencesTable: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', default: null, index: true },
    referencesColumn: { type: mongoose.Schema.Types.ObjectId, ref: 'Column', default: null, index: true },
  },
  { timestamps: true }
);

columnSchema.index({ tableId: 1, nameKey: 1 }, { unique: true });

columnSchema.pre('validate', function setNameKey(next) {
  if (this.name) this.nameKey = this.name.toLowerCase();
  next();
});

module.exports = mongoose.model('Column', columnSchema);
