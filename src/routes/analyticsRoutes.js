const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middlewares/authMiddleware');
const { getDashboardSummary } = require('../controllers/analyticsController');
const { getConsultantInsights } = require('../controllers/consultantController');
const { getPredictiveInsights } = require('../controllers/predictiveController');

// Require authentication but no specific role
router.use(authenticateToken);

router.get('/dashboard', getDashboardSummary);
router.get('/consultant', getConsultantInsights);
router.get('/predictive', getPredictiveInsights);

module.exports = router;
