const express = require('express');
const { protect } = require('../middleware/auth');
const queries = require('../controllers/queryController');
const history = require('../controllers/historyController');
const collections = require('../controllers/collectionController');
const templates = require('../controllers/templateController');
const favorites = require('../controllers/favoriteController');

// Every library route requires a logged-in user
const withAuth = (router) => {
  router.use(protect);
  return router;
};

const queryRouter = withAuth(express.Router());
queryRouter.route('/').get(queries.listQueries).post(queries.createQuery);
queryRouter.route('/:id').get(queries.getQuery).put(queries.updateQuery).delete(queries.deleteQuery);
queryRouter.post('/:id/duplicate', queries.duplicateQuery);

const historyRouter = withAuth(express.Router());
historyRouter.route('/').get(history.listHistory).post(history.createHistory).delete(history.clearHistory);
historyRouter.delete('/:id', history.deleteHistory);

const collectionRouter = withAuth(express.Router());
collectionRouter.route('/').get(collections.listCollections).post(collections.createCollection);
collectionRouter.route('/:id').put(collections.updateCollection).delete(collections.deleteCollection);

const templateRouter = withAuth(express.Router());
templateRouter.route('/').get(templates.listTemplates).post(templates.createTemplate);
templateRouter.route('/:id').put(templates.updateTemplate).delete(templates.deleteTemplate);
templateRouter.post('/:id/duplicate', templates.duplicateTemplate);

const favoriteRouter = withAuth(express.Router());
favoriteRouter.route('/').get(favorites.listFavorites).post(favorites.addFavorite);
favoriteRouter.delete('/:itemType/:itemId', favorites.removeFavorite);

module.exports = {
  queries: queryRouter,
  history: historyRouter,
  collections: collectionRouter,
  templates: templateRouter,
  favorites: favoriteRouter,
};
