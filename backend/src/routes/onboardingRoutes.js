const express = require('express');
const router = express.Router();
const { completeOnboarding } = require('../controllers/onboardingController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, completeOnboarding);

module.exports = router;
