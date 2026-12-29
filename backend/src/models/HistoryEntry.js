const mongoose = require('mongoose');

// Every generated query is recorded here automatically by the builder
const historyEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    label: { type: String, trim: true, maxlength: 120, default: '' },
    sql: { type: String, required: true, maxlength: 20000 },
    queryType: { type: String, enum: ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'OTHER'], default: 'SELECT' },
    databaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Database', default: null },
    databaseName: { type: String, trim: true, maxlength: 80, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

historyEntrySchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('HistoryEntry', historyEntrySchema);
