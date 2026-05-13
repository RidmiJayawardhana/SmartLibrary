const User = require('../models/User');
const { Settings, Notification } = require('../models/OtherModels');
require('dotenv').config();

const DEFAULT_SETTINGS = [
  { key: 'max_borrow_limit',       value: 5,    description: 'Max books a member can borrow at once' },
  { key: 'loan_days',              value: 14,   description: 'Standard loan period in days' },
  { key: 'fine_per_day',           value: 10,   description: 'Fine per overdue day (LKR)' },
  { key: 'max_fine',               value: 500,  description: 'Maximum fine per book (LKR)' },
  { key: 'reservation_expiry_hours',value: 48,  description: 'Hours before reservation expires' },
  { key: 'grace_period_days',      value: 1,    description: 'Grace days before fine starts' },
  { key: 'max_renewals',           value: 2,    description: 'Max book renewals allowed' },
  { key: 'low_stock_threshold',    value: 2,    description: 'Alert when available copies fall below this' },
  { key: 'library_name',           value: 'SmartLibrary', description: 'Library name' },
  { key: 'library_email',          value: '',   description: 'Library contact email' },
  { key: 'library_phone',          value: '',   description: 'Library contact phone' },
  { key: 'working_hours',          value: '8:00 AM - 6:00 PM', description: 'Library working hours' },
  { key: 'membership_fee_student', value: 500,  description: 'Annual membership fee for students (LKR)' },
  { key: 'membership_fee_adult',   value: 1000, description: 'Annual membership fee for adults (LKR)' },
  { key: 'membership_fee_senior',  value: 500,  description: 'Annual membership fee for senior citizens (LKR)' },
  { key: 'membership_fee_staff',   value: 0,    description: 'Annual membership fee for staff (LKR)' },
  { key: 'membership_fee_child',   value: 300,  description: 'Annual membership fee for children (LKR)' },
  { key: 'max_fine_threshold',     value: 1000, description: 'Max outstanding fine before borrowing is restricted (LKR)' }
];

const seedAdmin = async () => {
  try {
    const existing = await User.findOne({ role: 'admin' });
    if (!existing) {
      await User.create({
        fullName: 'Ridmi Jayawardhana',
        email: process.env.ADMIN_EMAIL || 'jayawardhanaridmi0125@gmail.com',
        username: process.env.ADMIN_USERNAME || 'ridmi_p',
        password: process.env.ADMIN_PASSWORD || '12345678rP@',
        role: 'admin',
        status: 'active',
        isFirstLogin: true,
        mustChangePassword: true
      });
      console.log('✅ First Admin seeded');
    }

    // Seed settings
    for (const s of DEFAULT_SETTINGS) {
      await Settings.findOneAndUpdate({ key: s.key }, s, { upsert: true, new: true });
    }
    console.log('✅ Default settings seeded');
  } catch (err) {
    console.error('Seeder error:', err.message);
  }
};

module.exports = { seedAdmin };
