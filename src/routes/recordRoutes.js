const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middlewares/authMiddleware');
const 
{ 
    getRecords, 
    getRecordById, 
    createRecord, 
    updateRecord, 
    deleteRecord 
} = require('../controllers/recordsController');

// Validate JWT on all routes here
router.use(authenticateToken);

// Viewers, Analysts, and Admins can read records
router.get('/', requireRole(['viewer', 'analyst', 'admin']), getRecords);
router.get('/:id', requireRole(['viewer', 'analyst', 'admin']), getRecordById);

// Only Admins can create or modify records
router.post('/', requireRole(['admin']), createRecord);
router.put('/:id', requireRole(['admin', 'analyst']), updateRecord);
router.delete('/:id', requireRole(['admin']), deleteRecord);

module.exports = router;
