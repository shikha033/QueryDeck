const express = require('express');
const { protect } = require('../middleware/auth');
const search = require('../controllers/searchController');

const router = express.Router();
router.use(protect);
router.get('/', search.search);

module.exports = router;
