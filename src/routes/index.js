const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const recordRoutes = require('./recordRoutes');
const userRoutes = require('./userRoutes');
const analyticsRoutes = require('./analyticsRoutes');

// Mount authentication routes
router.use('/auth', authRoutes);

// Mount records routes
router.use('/records', recordRoutes);

// Mount user management routes
router.use('/users', userRoutes);

// Mount analytics routes
router.use('/analytics', analyticsRoutes);


module.exports = router;
