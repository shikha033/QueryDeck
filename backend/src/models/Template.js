const mongoose = require('mongoose');

// User-created templates. Built-in templates live in data/builtinTemplates.js.
const templateSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Template name is required'], trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    category: { type: String, trim: true, maxlength: 40, default: 'Custom' },
    sql: { type: String, required: [true, 'SQL is required'], maxlength: 20000 },
    queryType: { type: String, enum: ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'OTHER'], default: 'SELECT' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Template', templateSchema);
