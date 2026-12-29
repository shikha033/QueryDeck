const Template = require('../models/Template');
const Favorite = require('../models/Favorite');
const { BUILTIN_TEMPLATES, findBuiltin } = require('../data/builtinTemplates');
const { findOwned, isValidId } = require('../utils/schema');
const { QUERY_TYPES, MAX_SQL, cleanText, serializeTemplate } = require('../utils/library');

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const isBuiltInId = (id) => typeof id === 'string' && id.startsWith('builtin-');

const favoriteSet = async (userId) =>
  new Set((await Favorite.find({ userId, itemType: 'template' }).select('itemId').lean()).map((f) => f.itemId));

const toBuiltInView = (t, favs) => ({
  id: t.id,
  name: t.name,
  description: t.description,
  category: t.category,
  sql: t.sql,
  queryType: t.queryType,
  isBuiltIn: true,
  isFavorite: favs.has(t.id),
});

// Reads and validates template fields. Returns { fields } or { error }.
const readTemplate = (body, { partial = false } = {}) => {
  const fields = {};
  if (body.name !== undefined || !partial) {
    const name = cleanText(body.name, 80);
    if (!name) return { error: 'Template name is required' };
    fields.name = name;
  }
  if (body.description !== undefined) fields.description = cleanText(body.description, 300);
  if (body.category !== undefined || !partial) fields.category = cleanText(body.category, 40) || 'Custom';
  if (body.sql !== undefined || !partial) {
    const sql = typeof body.sql === 'string' ? body.sql.trim() : '';
    if (!sql) return { error: 'SQL is required' };
    if (sql.length > MAX_SQL) return { error: 'SQL is too long' };
    fields.sql = sql;
  }
  if (body.queryType !== undefined) {
    if (!QUERY_TYPES.includes(body.queryType)) return { error: 'Invalid query type' };
    fields.queryType = body.queryType;
  }
  return { fields };
};

// GET /api/templates?search=&category=
exports.listTemplates = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const favs = await favoriteSet(req.user.id);
    const userTemplates = await Template.find({ userId: req.user.id }).sort({ updatedAt: -1 });

    let templates = [
      ...BUILTIN_TEMPLATES.map((t) => toBuiltInView(t, favs)),
      ...userTemplates.map((t) => serializeTemplate(t, favs.has(String(t._id)))),
    ];

    if (category) templates = templates.filter((t) => t.category === category);
    if (search) {
      const term = String(search).toLowerCase().slice(0, 100);
      templates = templates.filter((t) =>
        [t.name, t.description, t.category].some((field) => (field || '').toLowerCase().includes(term))
      );
    }

    const categories = [...new Set([...BUILTIN_TEMPLATES, ...userTemplates].map((t) => t.category))].sort();
    res.json({ success: true, templates, categories });
  } catch (error) {
    next(error);
  }
};

// POST /api/templates
exports.createTemplate = async (req, res, next) => {
  try {
    const { fields, error } = readTemplate(req.body);
    if (error) return fail(res, 400, error);

    const template = await Template.create({ userId: req.user.id, queryType: 'SELECT', ...fields });
    res.status(201).json({ success: true, message: 'Template created', template: serializeTemplate(template, false) });
  } catch (error) {
    next(error);
  }
};

// PUT /api/templates/:id
exports.updateTemplate = async (req, res, next) => {
  try {
    if (isBuiltInId(req.params.id)) {
      return fail(res, 403, 'Built-in templates cannot be edited. Duplicate it to make your own version.');
    }
    const template = await findOwned(Template, req.params.id, req.user.id);
    if (!template) return fail(res, 404, 'Template not found');

    const { fields, error } = readTemplate(req.body, { partial: true });
    if (error) return fail(res, 400, error);

    Object.assign(template, fields);
    await template.save();

    const favs = await favoriteSet(req.user.id);
    res.json({ success: true, message: 'Template updated', template: serializeTemplate(template, favs.has(String(template._id))) });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/templates/:id
exports.deleteTemplate = async (req, res, next) => {
  try {
    if (isBuiltInId(req.params.id)) return fail(res, 403, 'Built-in templates cannot be deleted');
    const template = await findOwned(Template, req.params.id, req.user.id);
    if (!template) return fail(res, 404, 'Template not found');

    await Favorite.deleteMany({ userId: req.user.id, itemType: 'template', itemId: String(template._id) });
    const deletedName = template.name;
    await template.deleteOne();

    res.json({ success: true, message: `Template "${deletedName}" deleted` });
  } catch (error) {
    next(error);
  }
};

// POST /api/templates/:id/duplicate   works for built-in and custom templates
exports.duplicateTemplate = async (req, res, next) => {
  try {
    let source;
    if (isBuiltInId(req.params.id)) {
      const builtin = findBuiltin(req.params.id);
      if (!builtin) return fail(res, 404, 'Template not found');
      source = builtin;
    } else {
      if (!isValidId(req.params.id)) return fail(res, 404, 'Template not found');
      source = await findOwned(Template, req.params.id, req.user.id);
      if (!source) return fail(res, 404, 'Template not found');
    }

    const copy = await Template.create({
      userId: req.user.id,
      name: `${source.name} (copy)`.slice(0, 80),
      description: source.description || '',
      category: source.category || 'Custom',
      sql: source.sql,
      queryType: source.queryType,
    });
    res.status(201).json({ success: true, message: 'Template duplicated', template: serializeTemplate(copy, false) });
  } catch (error) {
    next(error);
  }
};
