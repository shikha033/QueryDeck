const mongoose = require('mongoose');

const savedQuerySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Query name is required'], trim: true, maxlength: 80 },
    sql: { type: String, required: [true, 'SQL is required'], maxlength: 20000 },
    queryType: { type: String, enum: ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'OTHER'], default: 'SELECT' },
    databaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Database', default: null, index: true },
    collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', default: null, index: true },
    isPinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SavedQuery', savedQuerySchema);
