const express = require('express');
const router = express.Router();
const { createJournal, getJournals, getJournalById } = require('../controllers/journalController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, createJournal);
router.get('/', authMiddleware, getJournals);
router.get('/:id', authMiddleware, getJournalById);

module.exports = router;
