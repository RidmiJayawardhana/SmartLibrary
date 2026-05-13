const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const app = express();

// Security middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/users',       require('./routes/users'));
app.use('/api/books',       require('./routes/books'));
app.use('/api/categories',  require('./routes/categories'));
app.use('/api/copies',      require('./routes/bookCopies'));
app.use('/api/borrows',     require('./routes/borrows'));
app.use('/api/reservations',require('./routes/reservations'));
app.use('/api/fines',       require('./routes/fines'));
app.use('/api/payments',    require('./routes/payments'));
app.use('/api/memberships', require('./routes/memberships'));
app.use('/api/suppliers',   require('./routes/suppliers'));
app.use('/api/acquisitions',require('./routes/acquisitions'));
app.use('/api/notifications',require('./routes/notifications'));
app.use('/api/feedback',    require('./routes/feedback'));
app.use('/api/reports',     require('./routes/reports'));
app.use('/api/audit',       require('./routes/audit'));
app.use('/api/settings',    require('./routes/settings'));
app.use('/api/sessions',    require('./routes/sessions'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'SmartLibrary API running' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Connect DB and start
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB connected');
    const { seedAdmin } = require('./utils/seeder');
    await seedAdmin();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

module.exports = app;
