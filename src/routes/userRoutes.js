const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middlewares/authMiddleware');
const 
{ 
    getAllUsers, 
    updateUserRole, 
    updateUserStatus 
} = require('../controllers/userController');

// Removed authentication for easier development testing
// router.use(authenticateToken);

router.get('/', getAllUsers);
router.put('/:id/role', updateUserRole);
router.put('/:id/status', updateUserStatus);

module.exports = router;
