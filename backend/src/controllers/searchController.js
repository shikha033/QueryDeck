const Database = require('../models/Database');
const Table = require('../models/Table');
const SavedQuery = require('../models/SavedQuery');
const Collection = require('../models/Collection');
const Template = require('../models/Template');
const { BUILTIN_TEMPLATES } = require('../data/builtinTemplates');
const { escapeRegex } = require('../utils/library');

const LIMIT = 6;

// GET /api/search?q=term
// Searches databases, tables, saved queries, templates and collections for the current user.
exports.search = async (req, res, next) => {
  try {
    const term = String(req.query.q || '').trim().slice(0, 80);
    const empty = { databases: [], tables: [], queries: [], templates: [], collections: [] };
    if (!term) return res.json({ success: true, results: empty });

    const pattern = { $regex: escapeRegex(term), $options: 'i' };
    const userId = req.user.id;

    const [databases, tables, queries, templates, collections] = await Promise.all([
      Database.find({ userId, name: pattern }).sort({ name: 1 }).limit(LIMIT),
      Table.find({ userId, name: pattern }).sort({ name: 1 }).limit(LIMIT),
      SavedQuery.find({ userId, $or: [{ name: pattern }, { sql: pattern }] }).sort({ updatedAt: -1 }).limit(LIMIT),
      Template.find({ userId, $or: [{ name: pattern }, { description: pattern }, { category: pattern }] }).limit(LIMIT),
      Collection.find({ userId, name: pattern }).sort({ name: 1 }).limit(LIMIT),
    ]);

    // Table results show which database they belong to
    const dbIds = [...new Set(tables.map((t) => String(t.databaseId)))];
    const dbNames = Object.fromEntries(
      (await Database.find({ _id: { $in: dbIds } }).select('name').lean()).map((d) => [String(d._id), d.name])
    );

    const lower = term.toLowerCase();
    const builtins = BUILTIN_TEMPLATES.filter((t) =>
      [t.name, t.description, t.category].some((field) => field.toLowerCase().includes(lower))
    ).slice(0, LIMIT);

    res.json({
      success: true,
      results: {
        databases: databases.map((d) => ({ id: d._id, name: d.name, description: d.description })),
        tables: tables.map((t) => ({
          id: t._id,
          name: t.name,
          databaseId: t.databaseId,
          databaseName: dbNames[String(t.databaseId)] || '',
        })),
        queries: queries.map((q) => ({ id: q._id, name: q.name, queryType: q.queryType, databaseId: q.databaseId })),
        templates: [
          ...builtins.map((t) => ({ id: t.id, name: t.name, category: t.category, isBuiltIn: true })),
          ...templates.map((t) => ({ id: t._id, name: t.name, category: t.category, isBuiltIn: false })),
        ].slice(0, LIMIT),
        collections: collections.map((c) => ({ id: c._id, name: c.name, color: c.color })),
      },
    });
  } catch (error) {
    next(error);
  }
};
