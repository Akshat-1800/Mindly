const express = require('express');
const router = express.Router();
const { submitGAD7 } = require('../controllers/questionnaireController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/gad7', authMiddleware, submitGAD7);

module.exports = router;
