const express = require('express');
const router = express.Router();
const { googleSignIn, register, login } = require('../controllers/authController');
const { validateRegistration } = require('../validators/authValidator');

router.post('/google', googleSignIn);
router.post('/register', validateRegistration, register);
router.post('/login', login);

module.exports = router;
