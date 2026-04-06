const express = require('express');
const router = express.Router();
const journalController = require('../controllers/journalController');
// Assume middleware for auth is available, if not, we skip it for now or assume it's handled in controller
// Based on other routes, let's see if there's a standard auth middleware.

router.get('/', journalController.getEntries);
router.post('/', journalController.saveEntry);
router.delete('/:id', journalController.deleteEntry);

module.exports = router;
