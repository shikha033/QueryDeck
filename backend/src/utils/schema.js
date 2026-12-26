const mongoose = require('mongoose');

const DATA_TYPES = ['string', 'number', 'boolean', 'date', 'text'];

// Names become SQL identifiers later, so keep them simple and safe
const IDENTIFIER_RULE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const MAX_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 300;

const validateIdentifier = (label, value) => {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name) return `${label} is required`;
  if (name.length > MAX_NAME_LENGTH) return `${label} cannot exceed ${MAX_NAME_LENGTH} characters`;
  if (!IDENTIFIER_RULE.test(name)) {
    return `${label} can only use letters, numbers and underscores, and cannot start with a number`;
  }
  return '';
};

const cleanDescription = (value) =>
  typeof value === 'string' ? value.trim().slice(0, MAX_DESCRIPTION_LENGTH) : '';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const isDuplicateKeyError = (error) => Boolean(error && error.code === 11000);

// Fetch a document only if it belongs to the requesting user
const findOwned = (Model, id, userId) => {
  if (!isValidId(id)) return null;
  return Model.findOne({ _id: id, userId });
};

const serializeDatabase = (db, tableCount = 0) => ({
  id: db._id,
  name: db.name,
  description: db.description,
  tableCount,
  createdAt: db.createdAt,
  updatedAt: db.updatedAt,
});

const serializeTable = (table, columnCount) => ({
  id: table._id,
  databaseId: table.databaseId,
  name: table.name,
  description: table.description,
  ...(columnCount !== undefined && { columnCount }),
  createdAt: table.createdAt,
  updatedAt: table.updatedAt,
});

const serializeColumn = (col) => ({
  id: col._id,
  tableId: col.tableId,
  name: col.name,
  dataType: col.dataType,
  required: col.required,
  isPrimaryKey: col.isPrimaryKey,
  isForeignKey: col.isForeignKey,
  referencesTableId: col.referencesTable || null,
  referencesColumnId: col.referencesColumn || null,
  createdAt: col.createdAt,
  updatedAt: col.updatedAt,
});

module.exports = {
  DATA_TYPES,
  validateIdentifier,
  cleanDescription,
  isValidId,
  isDuplicateKeyError,
  findOwned,
  serializeDatabase,
  serializeTable,
  serializeColumn,
};
