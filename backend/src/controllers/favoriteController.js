const Favorite = require('../models/Favorite');
const SavedQuery = require('../models/SavedQuery');
const Template = require('../models/Template');
const { findBuiltin } = require('../data/builtinTemplates');
const { isValidId } = require('../utils/schema');
const { serializeQuery, serializeTemplate } = require('../utils/library');

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const ITEM_TYPES = ['query', 'template'];

// GET /api/favorites  -> { queries, templates }
exports.listFavorites = async (req, res, next) => {
  try {
    const favs = await Favorite.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
    const queryIds = favs.filter((f) => f.itemType === 'query' && isValidId(f.itemId)).map((f) => f.itemId);
    const templateIds = favs.filter((f) => f.itemType === 'template' && isValidId(f.itemId)).map((f) => f.itemId);
    const builtinIds = favs.filter((f) => f.itemType === 'template' && !isValidId(f.itemId)).map((f) => f.itemId);

    const queries = await SavedQuery.find({ userId: req.user.id, _id: { $in: queryIds } });
    const userTemplates = await Template.find({ userId: req.user.id, _id: { $in: templateIds } });
    const builtins = builtinIds.map(findBuiltin).filter(Boolean);

    res.json({
      success: true,
      queries: queries.map((q) => serializeQuery(q, true)),
      templates: [
        ...builtins.map((t) => ({ ...t, isBuiltIn: true, isFavorite: true })),
        ...userTemplates.map((t) => serializeTemplate(t, true)),
      ],
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/favorites   { itemType: 'query' | 'template', itemId }
exports.addFavorite = async (req, res, next) => {
  try {
    const { itemType, itemId } = req.body;
    if (!ITEM_TYPES.includes(itemType) || !itemId) return fail(res, 400, 'Choose what to favorite');

    // The item must exist and belong to this user (built-in templates are shared)
    if (itemType === 'query') {
      if (!isValidId(itemId) || !(await SavedQuery.exists({ _id: itemId, userId: req.user.id }))) {
        return fail(res, 404, 'Query not found');
      }
    } else if (!findBuiltin(itemId)) {
      if (!isValidId(itemId) || !(await Template.exists({ _id: itemId, userId: req.user.id }))) {
        return fail(res, 404, 'Template not found');
      }
    }

    await Favorite.updateOne(
      { userId: req.user.id, itemType, itemId: String(itemId) },
      { $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
    res.status(201).json({ success: true, message: 'Added to favorites' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/favorites/:itemType/:itemId
exports.removeFavorite = async (req, res, next) => {
  try {
    const { itemType, itemId } = req.params;
    if (!ITEM_TYPES.includes(itemType)) return fail(res, 400, 'Invalid item type');
    await Favorite.deleteOne({ userId: req.user.id, itemType, itemId: String(itemId) });
    res.json({ success: true, message: 'Removed from favorites' });
  } catch (error) {
    next(error);
  }
};
