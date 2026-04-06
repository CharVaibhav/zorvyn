require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so Next.js on port 3001 can talk to Express on port 3000
app.use(cors());

// 1. Database connection begins here
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Exporting so routes can use it
module.exports = { supabase };

app.use(express.json());

const rateLimit = require('express-rate-limit');

// Rate limiting: max 150 requests per 15 minutes
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 150,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests from this IP, please try again after 15 minutes." }
});

// 2. Import and use routes
app.use('/api', apiLimiter);
const apiRoutes = require('./src/routes/index');
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.json({ message: "Finance Dashboard Backend is running!" });
});

// 3. Global Error Handler (must be at the end)
const errorHandler = require('./src/middlewares/errorHandler');
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
