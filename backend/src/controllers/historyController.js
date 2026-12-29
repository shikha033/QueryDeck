const HistoryEntry = require('../models/HistoryEntry');
const Database = require('../models/Database');
const { findOwned, isValidId } = require('../utils/schema');
const { QUERY_TYPES, MAX_SQL, escapeRegex, cleanText, serializeHistory } = require('../utils/library');

const fail = (res, status, message) => res.status(status).json({ success: false, message });

// GET /api/history?search=&databaseId=&queryType=&from=&to=&limit=
exports.listHistory = async (req, res, next) => {
  try {
    const { search, databaseId, queryType, from, to, limit } = req.query;
    const filter = { userId: req.user.id };

    if (search) {
      const pattern = { $regex: escapeRegex(String(search).slice(0, 100)), $options: 'i' };
      filter.$or = [{ sql: pattern }, { label: pattern }, { databaseName: pattern }];
    }
    if (databaseId && isValidId(databaseId)) filter.databaseId = databaseId;
    if (queryType && QUERY_TYPES.includes(queryType)) filter.queryType = queryType;

    const range = {};
    const start = from ? new Date(from) : null;
    if (start && !isNaN(start)) range.$gte = start;
    const end = to ? new Date(to) : null;
    if (end && !isNaN(end)) {
      end.setHours(23, 59, 59, 999); // include the whole end day
      range.$lte = end;
    }
    if (Object.keys(range).length) filter.createdAt = range;

    const max = Math.min(Number(limit) || 100, 200);
    const entries = await HistoryEntry.find(filter).sort({ createdAt: -1 }).limit(max);
    res.json({ success: true, entries: entries.map(serializeHistory) });
  } catch (error) {
    next(error);
  }
};

// POST /api/history   { sql, queryType, label, databaseId }
// The same SQL for the same database is not recorded twice in a row.
exports.createHistory = async (req, res, next) => {
  try {
    const sql = typeof req.body.sql === 'string' ? req.body.sql.trim() : '';
    if (!sql) return fail(res, 400, 'SQL is required');
    if (sql.length > MAX_SQL) return fail(res, 400, 'SQL is too long');

    let databaseId = null;
    let databaseName = cleanText(req.body.databaseName, 80);
    if (req.body.databaseId) {
      const db = await findOwned(Database, req.body.databaseId, req.user.id);
      if (db) {
        databaseId = db._id;
        databaseName = db.name;
      }
    }

    const last = await HistoryEntry.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    if (last && last.sql === sql && String(last.databaseId || '') === String(databaseId || '')) {
      return res.json({ success: true, duplicate: true, entry: serializeHistory(last) });
    }

    const entry = await HistoryEntry.create({
      userId: req.user.id,
      label: cleanText(req.body.label, 120),
      sql,
      queryType: QUERY_TYPES.includes(req.body.queryType) ? req.body.queryType : 'SELECT',
      databaseId,
      databaseName,
    });
    res.status(201).json({ success: true, entry: serializeHistory(entry) });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/history/:id
exports.deleteHistory = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) return fail(res, 404, 'History entry not found');
    const result = await HistoryEntry.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!result.deletedCount) return fail(res, 404, 'History entry not found');
    res.json({ success: true, message: 'Removed from history' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/history   (clear everything)
exports.clearHistory = async (req, res, next) => {
  try {
    const result = await HistoryEntry.deleteMany({ userId: req.user.id });
    res.json({ success: true, message: `Cleared ${result.deletedCount} entries` });
  } catch (error) {
    next(error);
  }
};
