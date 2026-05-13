const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; background: #FAFAFA; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 30px auto; background: #fff; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: #1E3A5F; padding: 30px; text-align: center; }
    .header h1 { color: #C9A227; margin: 0; font-size: 24px; }
    .header p { color: #F5F1E6; margin: 5px 0 0; font-size: 13px; }
    .body { padding: 30px; color: #333; }
    .body h2 { color: #1E3A5F; }
    .btn { display: inline-block; background: #C9A227; color: #fff; padding: 12px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 16px 0; }
    .otp-box { background: #F5F1E6; border: 2px dashed #C9A227; border-radius: 8px; padding: 20px; text-align: center; font-size: 36px; letter-spacing: 8px; font-weight: bold; color: #1E3A5F; margin: 20px 0; }
    .footer { background: #1E3A5F; color: #F5F1E6; padding: 16px; text-align: center; font-size: 12px; }
    .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
    .badge { display: inline-block; background: #C9A227; color: #fff; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📚 SmartLibrary</h1>
      <p>Your Digital Library Management System</p>
    </div>
    <div class="body">${content}</div>
    <div class="footer">© ${new Date().getFullYear()} SmartLibrary. All rights reserved.</div>
  </div>
</body>
</html>`;

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html
    });
    console.log(`✉️ Email sent to ${to}`);
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

// ── Templates ─────────────────────────────────────────────────────────────────

exports.sendOTPEmail = async (to, name, otp) => {
  const html = baseTemplate(`
    <h2>Hello, ${name}!</h2>
    <p>Your One-Time Password (OTP) for SmartLibrary verification is:</p>
    <div class="otp-box">${otp}</div>
    <p>This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
  `);
  await sendEmail({ to, subject: '🔐 SmartLibrary - OTP Verification', html });
};

exports.sendWelcomeEmail = async (to, name) => {
  const html = baseTemplate(`
    <h2>Welcome to SmartLibrary, ${name}!</h2>
    <p>Your registration is <span class="badge">Pending Approval</span></p>
    <p>A librarian or admin will review and approve your membership soon. You'll receive an email once your account is activated.</p>
    <p>Thank you for joining SmartLibrary!</p>
  `);
  await sendEmail({ to, subject: '📚 Welcome to SmartLibrary', html });
};

exports.sendAccountApprovedEmail = async (to, name) => {
  const html = baseTemplate(`
    <h2>Your Account is Approved! 🎉</h2>
    <p>Hi ${name}, great news! Your SmartLibrary account has been approved.</p>
    <a href="${process.env.FRONTEND_URL}/login" class="btn">Login Now</a>
  `);
  await sendEmail({ to, subject: '✅ SmartLibrary Account Approved', html });
};

exports.sendBorrowConfirmEmail = async (to, name, book, dueDate) => {
  const html = baseTemplate(`
    <h2>Book Borrowed Successfully!</h2>
    <p>Hi ${name}, you have borrowed:</p>
    <div style="background:#F5F1E6;padding:16px;border-radius:8px;margin:16px 0;">
      <strong>${book.title}</strong><br>
      by ${book.authors?.join(', ')}<br>
      <span class="badge">Due: ${new Date(dueDate).toLocaleDateString()}</span>
    </div>
    <p>Please return the book on or before the due date to avoid fines.</p>
  `);
  await sendEmail({ to, subject: '📖 SmartLibrary - Borrow Confirmation', html });
};

exports.sendDueReminderEmail = async (to, name, book, dueDate) => {
  const html = baseTemplate(`
    <h2>⏰ Book Due Soon!</h2>
    <p>Hi ${name}, this is a reminder that your borrowed book is due soon:</p>
    <div style="background:#F5F1E6;padding:16px;border-radius:8px;margin:16px 0;">
      <strong>${book.title}</strong><br>
      <span class="badge" style="background:#C9A227;">Due: ${new Date(dueDate).toLocaleDateString()}</span>
    </div>
    <p>Please return it on time to avoid overdue fines.</p>
    <a href="${process.env.FRONTEND_URL}/member/my-books" class="btn">View My Books</a>
  `);
  await sendEmail({ to, subject: '⏰ SmartLibrary - Due Date Reminder', html });
};

exports.sendOverdueEmail = async (to, name, book, daysOverdue, fine) => {
  const html = baseTemplate(`
    <h2>📢 Overdue Book Alert</h2>
    <p>Hi ${name}, your borrowed book is overdue:</p>
    <div style="background:#fff0f0;border:1px solid #f00;padding:16px;border-radius:8px;margin:16px 0;">
      <strong>${book.title}</strong><br>
      Days Overdue: <span style="color:red;font-weight:bold;">${daysOverdue} days</span><br>
      Fine Amount: <span style="color:red;font-weight:bold;">LKR ${fine}</span>
    </div>
    <p>Please return the book immediately to stop accruing fines.</p>
    <a href="${process.env.FRONTEND_URL}/member/fines" class="btn">View Fines</a>
  `);
  await sendEmail({ to, subject: '🚨 SmartLibrary - Overdue Book Alert', html });
};

exports.sendReservationReadyEmail = async (to, name, book, expiresAt) => {
  const html = baseTemplate(`
    <h2>📬 Reserved Book Available!</h2>
    <p>Hi ${name}, your reserved book is now available for collection:</p>
    <div style="background:#F5F1E6;padding:16px;border-radius:8px;margin:16px 0;">
      <strong>${book.title}</strong><br>
      <span class="badge" style="background:#c0392b;">Expires: ${new Date(expiresAt).toLocaleString()}</span>
    </div>
    <p>Please collect it before the expiry time. After that, your reservation will be cancelled.</p>
  `);
  await sendEmail({ to, subject: '📬 SmartLibrary - Reserved Book Ready', html });
};

exports.sendFinePaymentEmail = async (to, name, amount, method) => {
  const html = baseTemplate(`
    <h2>✅ Fine Payment Confirmed</h2>
    <p>Hi ${name}, your fine payment has been recorded:</p>
    <div style="background:#F5F1E6;padding:16px;border-radius:8px;margin:16px 0;">
      Amount Paid: <strong>LKR ${amount}</strong><br>
      Method: <span class="badge">${method}</span>
    </div>
    <p>Thank you for settling your dues!</p>
  `);
  await sendEmail({ to, subject: '✅ SmartLibrary - Fine Payment Confirmed', html });
};

exports.sendMembershipExpiryEmail = async (to, name, expiryDate) => {
  const html = baseTemplate(`
    <h2>⚠️ Membership Expiring Soon</h2>
    <p>Hi ${name}, your SmartLibrary membership is expiring on:</p>
    <div class="otp-box" style="font-size:20px;letter-spacing:2px;">${new Date(expiryDate).toLocaleDateString()}</div>
    <p>Please visit the library to renew your membership and continue borrowing books.</p>
  `);
  await sendEmail({ to, subject: '⚠️ SmartLibrary - Membership Expiring', html });
};

exports.sendPasswordResetEmail = async (to, name, otp) => {
  const html = baseTemplate(`
    <h2>🔑 Password Reset</h2>
    <p>Hi ${name}, you requested a password reset. Use the OTP below:</p>
    <div class="otp-box">${otp}</div>
    <p>This OTP expires in <strong>10 minutes</strong>.</p>
  `);
  await sendEmail({ to, subject: '🔑 SmartLibrary - Password Reset', html });
};

exports.sendAnnouncementEmail = async (to, name, title, message) => {
  const html = baseTemplate(`
    <h2>📣 Library Announcement</h2>
    <p>Hi ${name},</p>
    <div style="background:#F5F1E6;padding:16px;border-radius:8px;margin:16px 0;">
      <h3 style="color:#1E3A5F;">${title}</h3>
      <p>${message}</p>
    </div>
  `);
  await sendEmail({ to, subject: `📣 SmartLibrary - ${title}`, html });
};
