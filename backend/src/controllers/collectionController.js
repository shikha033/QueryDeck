const mongoose = require('mongoose');
const Collection = require('../models/Collection');
const SavedQuery = require('../models/SavedQuery');
const { COLLECTION_COLORS } = require('../models/Collection');
const { findOwned, isDuplicateKeyError } = require('../utils/schema');
const { cleanText } = require('../utils/library');

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const serialize = (c, queryCount = 0) => ({
  id: c._id,
  name: c.name,
  color: c.color,
  queryCount,
  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
});

const readName = (value) => {
  const name = cleanText(value, 40);
  return name ? { name } : { error: 'Collection name is required' };
};

// GET /api/collections
exports.listCollections = async (req, res, next) => {
  try {
    const collections = await Collection.find({ userId: req.user.id }).sort({ name: 1 });
    const counts = await SavedQuery.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.id), collectionId: { $ne: null } } },
      { $group: { _id: '$collectionId', count: { $sum: 1 } } },
    ]);
    const countById = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    res.json({
      success: true,
      collections: collections.map((c) => serialize(c, countById[String(c._id)] || 0)),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/collections
exports.createCollection = async (req, res, next) => {
  try {
    const { name, error } = readName(req.body.name);
    if (error) return fail(res, 400, error);

    const color = COLLECTION_COLORS.includes(req.body.color) ? req.body.color : 'sage';
    const collection = await Collection.create({ userId: req.user.id, name, color });
    res.status(201).json({ success: true, message: 'Collection created', collection: serialize(collection, 0) });
  } catch (error) {
    if (isDuplicateKeyError(error)) return fail(res, 409, 'You already have a collection with this name');
    next(error);
  }
};

// PUT /api/collections/:id
exports.updateCollection = async (req, res, next) => {
  try {
    const collection = await findOwned(Collection, req.params.id, req.user.id);
    if (!collection) return fail(res, 404, 'Collection not found');

    if (req.body.name !== undefined) {
      const { name, error } = readName(req.body.name);
      if (error) return fail(res, 400, error);
      collection.name = name;
    }
    if (req.body.color !== undefined && COLLECTION_COLORS.includes(req.body.color)) {
      collection.color = req.body.color;
    }
    await collection.save();

    const queryCount = await SavedQuery.countDocuments({ userId: req.user.id, collectionId: collection._id });
    res.json({ success: true, message: 'Collection updated', collection: serialize(collection, queryCount) });
  } catch (error) {
    if (isDuplicateKeyError(error)) return fail(res, 409, 'You already have a collection with this name');
    next(error);
  }
};

// DELETE /api/collections/:id   (queries inside are kept and become unfiled)
exports.deleteCollection = async (req, res, next) => {
  try {
    const collection = await findOwned(Collection, req.params.id, req.user.id);
    if (!collection) return fail(res, 404, 'Collection not found');

    await SavedQuery.updateMany({ userId: req.user.id, collectionId: collection._id }, { collectionId: null });
    const deletedName = collection.name;
    await collection.deleteOne();

    res.json({ success: true, message: `Collection "${deletedName}" deleted. Its queries were kept.` });
  } catch (error) {
    next(error);
  }
};
