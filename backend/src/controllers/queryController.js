const SavedQuery = require('../models/SavedQuery');
const Favorite = require('../models/Favorite');
const Database = require('../models/Database');
const Collection = require('../models/Collection');
const { findOwned, isValidId } = require('../utils/schema');
const { QUERY_TYPES, MAX_SQL, escapeRegex, cleanText, serializeQuery } = require('../utils/library');

const fail = (res, status, message) => res.status(status).json({ success: false, message });

const favoriteIds = async (userId) =>
  new Set((await Favorite.find({ userId, itemType: 'query' }).select('itemId').lean()).map((f) => String(f.itemId)));

// Reads the editable fields from a request body. Only fields that are present are returned.
const readFields = (body) => {
  const fields = {};
  if (body.name !== undefined) {
    const name = cleanText(body.name, 80);
    if (!name) return { error: 'Query name is required' };
    fields.name = name;
  }
  if (body.sql !== undefined) {
    const sql = typeof body.sql === 'string' ? body.sql.trim() : '';
    if (!sql) return { error: 'SQL cannot be empty' };
    if (sql.length > MAX_SQL) return { error: 'SQL is too long' };
    fields.sql = sql;
  }
  if (body.queryType !== undefined) {
    if (!QUERY_TYPES.includes(body.queryType)) return { error: 'Invalid query type' };
    fields.queryType = body.queryType;
  }
  if (body.isPinned !== undefined) fields.isPinned = Boolean(body.isPinned);
  return { fields };
};

// Checks that the database and collection (if given) belong to this user. null clears the link.
const resolveRefs = async (body, userId) => {
  const refs = {};
  if (body.databaseId !== undefined) {
    if (!body.databaseId) refs.databaseId = null;
    else {
      const db = await findOwned(Database, body.databaseId, userId);
      if (!db) return { error: 'The selected database was not found' };
      refs.databaseId = db._id;
    }
  }
  if (body.collectionId !== undefined) {
    if (!body.collectionId) refs.collectionId = null;
    else {
      const col = await findOwned(Collection, body.collectionId, userId);
      if (!col) return { error: 'The selected collection was not found' };
      refs.collectionId = col._id;
    }
  }
  return { refs };
};

// GET /api/queries?search=&collectionId=&databaseId=&favorites=true
exports.listQueries = async (req, res, next) => {
  try {
    const { search, collectionId, databaseId, favorites } = req.query;
    const filter = { userId: req.user.id };

    if (search) filter.name = { $regex: escapeRegex(String(search).slice(0, 80)), $options: 'i' };
    if (collectionId === 'none') filter.collectionId = null;
    else if (collectionId && isValidId(collectionId)) filter.collectionId = collectionId;
    if (databaseId && isValidId(databaseId)) filter.databaseId = databaseId;

    const favSet = await favoriteIds(req.user.id);
    let queries = await SavedQuery.find(filter).sort({ isPinned: -1, updatedAt: -1 });
    if (favorites === 'true') queries = queries.filter((q) => favSet.has(String(q._id)));

    res.json({ success: true, queries: queries.map((q) => serializeQuery(q, favSet.has(String(q._id)))) });
  } catch (error) {
    next(error);
  }
};

// POST /api/queries
exports.createQuery = async (req, res, next) => {
  try {
    const { fields, error } = readFields(req.body);
    if (error) return fail(res, 400, error);
    if (!fields.name || !fields.sql) return fail(res, 400, 'Name and SQL are required');

    const { refs, error: refError } = await resolveRefs(req.body, req.user.id);
    if (refError) return fail(res, 400, refError);

    const query = await SavedQuery.create({
      userId: req.user.id,
      queryType: 'SELECT',
      ...fields,
      ...refs,
    });
    res.status(201).json({ success: true, message: 'Query saved', query: serializeQuery(query, false) });
  } catch (error) {
    next(error);
  }
};

// GET /api/queries/:id
exports.getQuery = async (req, res, next) => {
  try {
    const query = await findOwned(SavedQuery, req.params.id, req.user.id);
    if (!query) return fail(res, 404, 'Query not found');
    const favSet = await favoriteIds(req.user.id);
    res.json({ success: true, query: serializeQuery(query, favSet.has(String(query._id))) });
  } catch (error) {
    next(error);
  }
};

// PUT /api/queries/:id   (rename, edit SQL, move, pin)
exports.updateQuery = async (req, res, next) => {
  try {
    const query = await findOwned(SavedQuery, req.params.id, req.user.id);
    if (!query) return fail(res, 404, 'Query not found');

    const { fields, error } = readFields(req.body);
    if (error) return fail(res, 400, error);

    const { refs, error: refError } = await resolveRefs(req.body, req.user.id);
    if (refError) return fail(res, 400, refError);

    Object.assign(query, fields, refs);
    await query.save();

    const favSet = await favoriteIds(req.user.id);
    res.json({ success: true, message: 'Query updated', query: serializeQuery(query, favSet.has(String(query._id))) });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/queries/:id
exports.deleteQuery = async (req, res, next) => {
  try {
    const query = await findOwned(SavedQuery, req.params.id, req.user.id);
    if (!query) return fail(res, 404, 'Query not found');

    await Favorite.deleteMany({ userId: req.user.id, itemType: 'query', itemId: String(query._id) });
    const deletedName = query.name;
    await query.deleteOne();

    res.json({ success: true, message: `"${deletedName}" deleted` });
  } catch (error) {
    next(error);
  }
};

// POST /api/queries/:id/duplicate
exports.duplicateQuery = async (req, res, next) => {
  try {
    const source = await findOwned(SavedQuery, req.params.id, req.user.id);
    if (!source) return fail(res, 404, 'Query not found');

    const copy = await SavedQuery.create({
      userId: req.user.id,
      name: `${source.name} (copy)`.slice(0, 80),
      sql: source.sql,
      queryType: source.queryType,
      databaseId: source.databaseId,
      collectionId: source.collectionId,
      isPinned: false,
    });
    res.status(201).json({ success: true, message: 'Query duplicated', query: serializeQuery(copy, false) });
  } catch (error) {
    next(error);
  }
};
