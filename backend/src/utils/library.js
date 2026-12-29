const QUERY_TYPES = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'OTHER'];
const MAX_SQL = 20000;

// Escape user input before using it in a MongoDB $regex search
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const cleanText = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const serializeQuery = (q, isFavorite = false) => ({
  id: q._id,
  name: q.name,
  sql: q.sql,
  queryType: q.queryType,
  databaseId: q.databaseId || null,
  collectionId: q.collectionId || null,
  isPinned: q.isPinned,
  isFavorite,
  createdAt: q.createdAt,
  updatedAt: q.updatedAt,
});

const serializeHistory = (h) => ({
  id: h._id,
  label: h.label,
  sql: h.sql,
  queryType: h.queryType,
  databaseId: h.databaseId || null,
  databaseName: h.databaseName,
  createdAt: h.createdAt,
});

const serializeTemplate = (t, isFavorite = false) => ({
  id: t._id,
  name: t.name,
  description: t.description,
  category: t.category,
  sql: t.sql,
  queryType: t.queryType,
  isBuiltIn: false,
  isFavorite,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt,
});

module.exports = {
  QUERY_TYPES,
  MAX_SQL,
  escapeRegex,
  cleanText,
  serializeQuery,
  serializeHistory,
  serializeTemplate,
};
