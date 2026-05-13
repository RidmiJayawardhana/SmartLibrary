<<<<<<< HEAD
# 📚 SmartLibrary — Library Management System

A full-featured, production-ready MERN stack library management system built for Sri Lankan libraries. Supports Admin, Librarian, and Member roles with complete workflows for cataloging, borrowing, fines (LKR), reservations, memberships, reports, and more.

---

## 🎨 Theme
| Element      | Color            | Hex        |
|--------------|------------------|------------|
| Primary      | Deep Navy Blue   | `#1E3A5F`  |
| Secondary    | Warm Beige       | `#F5F1E6`  |
| Accent       | Gold             | `#C9A227`  |
| Background   | Off White        | `#FAFAFA`  |
| Text         | Charcoal         | `#333333`  |

---

## 📦 Tech Stack
- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Frontend**: React 18, React Router v6, Chart.js
- **Auth**: JWT + bcrypt + 2FA (speakeasy) + OTP
- **Email**: Nodemailer + Gmail SMTP
- **Uploads**: Multer (local disk storage)
- **Payments**: PayHere sandbox (mock mode)
- **Currency**: Sri Lankan Rupees (LKR)

---

## ⚙️ Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- Gmail account with App Password enabled
- npm or yarn

---

## 🚀 Setup Instructions

### 1. Clone / Extract the Project

```
smartlibrary/
├── backend/
└── frontend/
```

---

### 2. Backend Setup

```bash
cd smartlibrary/backend
npm install
```

#### Create `.env` file

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
NODE_ENV=development

# Your MongoDB connection string
MONGO_URI=mongodb://localhost:27017/smartlibrary

# JWT secrets (change these!)
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Gmail SMTP (use App Password, NOT your Gmail password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM=SmartLibrary <your_gmail@gmail.com>

FRONTEND_URL=http://localhost:3000

# First Admin (auto-seeded on first run)
ADMIN_USERNAME=ridmi_p
ADMIN_EMAIL=jayawardhanaridmi0125@gmail.com
ADMIN_PASSWORD=12345678rP@
```

#### How to get Gmail App Password:
1. Go to your Google Account → Security
2. Enable 2-Step Verification
3. Go to App Passwords → Generate for "Mail"
4. Use that 16-character password in `EMAIL_PASS`

#### Start Backend

```bash
npm run dev        # Development (with nodemon)
# or
npm start          # Production
```

The first admin account is automatically created on startup.  
**First Admin Login:**
- Email: `jayawardhanaridmi0125@gmail.com`
- Password: `12345678rP@`
- ⚠️ You will be prompted to change password on first login.

---

### 3. Frontend Setup

```bash
cd smartlibrary/frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`  
Backend API proxy is configured to `http://localhost:5000`

---

## 👤 User Roles & Default Credentials

| Role      | How to Access |
|-----------|---------------|
| **Admin** | Pre-seeded. Login at `/login` with above credentials |
| **Librarian** | Created by Admin via Admin Portal → Librarians |
| **Member** | Self-register at `/register` → Approved by Librarian/Admin |

---

## 📄 Key Pages

### Public
| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/browse` | Browse book catalog (no login needed) |
| `/books/:id` | Book detail page |
| `/login` | Login for all roles |
| `/register` | Member self-registration |
| `/forgot-password` | OTP-based password reset |

### Admin Portal (`/admin/...`)
| Route | Description |
|-------|-------------|
| `/admin` | Dashboard with stats & charts |
| `/admin/members` | Manage members (approve/suspend/delete) |
| `/admin/librarians` | Create & manage librarians |
| `/admin/books` | Full book CRUD, QR codes, bulk CSV import |
| `/admin/categories` | Book category management |
| `/admin/suppliers` | Supplier management |
| `/admin/acquisitions` | Record purchases & donations (LKR) |
| `/admin/reports` | Charts, Excel export, financial reports |
| `/admin/settings` | All system settings (fine rates in LKR, loan days, etc.) |
| `/admin/audit` | Full audit trail of all actions |
| `/admin/sessions` | Monitor & terminate user sessions |
| `/admin/feedback` | View & respond to member feedback |

### Librarian Portal (`/librarian/...`)
| Route | Description |
|-------|-------------|
| `/librarian` | Dashboard with daily overview |
| `/librarian/members` | View and approve members |
| `/librarian/books` | Browse catalog |
| `/librarian/borrow-return` | Issue & receive books |
| `/librarian/fines` | Record payments (LKR), waive fines |
| `/librarian/reservations` | Manage reservation queue |
| `/librarian/memberships` | Issue & renew memberships (LKR) |
| `/librarian/announcements` | Broadcast announcements |

### Member Portal (`/member/...`)
| Route | Description |
|-------|-------------|
| `/member` | Dashboard with borrowed books, fines (LKR), recommendations |
| `/member/my-books` | Currently borrowed + renew |
| `/member/reservations` | Reserve books, view queue |
| `/member/fines` | View & pay fines online (mock PayHere) |
| `/member/history` | Full borrow history |
| `/member/notifications` | In-system notifications |
| `/member/feedback` | Submit feedback & reviews |
| `/member/profile` | Update profile, change password |

---

## 💸 Fine & Payment System (LKR)

- All fines are calculated and displayed in **Sri Lankan Rupees (LKR)**
- Fine per day, maximum fine, and thresholds are configurable from Admin → Settings
- Payment methods: Cash (via librarian), Card, Online (mock PayHere sandbox)
- Receipts are generated for all payments

**Default fine settings (configurable):**
| Setting | Default |
|---------|---------|
| Fine per day | LKR 10 |
| Max fine per book | LKR 500 |
| Grace period | 1 day |
| Borrow restriction threshold | LKR 1,000 |

---

## 📧 Email Notifications Sent

| Trigger | Email Sent |
|---------|-----------|
| Member registration | Welcome + pending approval |
| Account approved | Approval confirmation |
| Book borrowed | Confirmation with due date |
| Due date reminder | Reminder email |
| Overdue book | Alert with fine amount (LKR) |
| Reservation ready | Collection notification with expiry |
| Fine payment | Payment confirmation (LKR) |
| Membership expiring | Renewal reminder |
| Announcement | Broadcast to all targeted users |

---

## 📊 Reports Available

- Monthly borrowing trend (bar chart)
- Inventory by copy status (doughnut chart)
- Financial report by payment type (LKR)
- Most borrowed books ranking
- Most active members
- Low stock alerts
- Export to Excel (.xlsx)

---

## 🔒 Security Features

- JWT authentication with 7-day expiry
- bcrypt password hashing
- Two-Factor Authentication (TOTP via speakeasy)
- OTP-based password reset via email
- Role-Based Access Control (Admin > Librarian > Member)
- Rate limiting on API
- Helmet security headers
- Audit logs for all critical actions
- Session monitoring & termination

---

## 📁 Project Structure

```
smartlibrary/
├── backend/
│   ├── config/           # DB config
│   ├── controllers/      # Business logic
│   │   ├── authController.js
│   │   ├── bookController.js
│   │   ├── borrowController.js
│   │   ├── libraryController.js  (reservations, fines, payments, memberships, suppliers, acquisitions)
│   │   └── miscController.js     (categories, notifications, feedback, settings, audit, reports, sessions)
│   ├── middleware/       # Auth, upload, audit middleware
│   ├── models/           # Mongoose models
│   │   ├── User.js
│   │   ├── Book.js
│   │   ├── LibraryModels.js  (BookCopy, BorrowRecord, Reservation)
│   │   └── OtherModels.js    (Fine, Payment, Membership, Supplier, Acquisition, AuditLog, Notification, Feedback, Settings)
│   ├── routes/           # Express routes (18 route files)
│   ├── uploads/          # Uploaded files
│   │   ├── books/        # Book cover images
│   │   └── profiles/     # Profile photos
│   ├── utils/
│   │   ├── email.js      # Nodemailer templates
│   │   ├── helpers.js    # OTP, fine calculator, pagination
│   │   └── seeder.js     # Admin seeder + default settings
│   └── server.js         # Express app entry point
│
└── frontend/
    ├── public/
    └── src/
        ├── components/
        │   └── common/   # Sidebar, Topbar, Modal, Pagination, etc.
        ├── context/      # AuthContext
        ├── pages/
        │   ├── public/   # Landing, Login, Register, Browse, BookDetail
        │   ├── admin/    # 12 admin pages
        │   ├── librarian/# 8 librarian pages
        │   └── member/   # 8 member pages
        ├── utils/
        │   └── api.js    # Axios + all API service functions
        ├── App.js        # Routing (28 routes)
        └── index.css     # Global styles with LKR Classic Library theme
```

---

## 🐛 Troubleshooting

**"Invalid object name" errors in MongoDB**
- Make sure `MONGO_URI` in `.env` is correct
- Run `npm run dev` — the seeder auto-runs on startup

**Emails not sending**
- Double-check `EMAIL_USER` and `EMAIL_PASS` (must be App Password)
- Make sure Gmail 2FA is enabled before generating App Password

**Port conflict**
- Change `PORT` in `.env` (backend)
- Frontend runs on 3000 by default (change in `package.json` scripts if needed)

**First admin can't log in**
- Ensure MongoDB is running
- Check the `.env` `ADMIN_EMAIL` and `ADMIN_PASSWORD` match what you try to log in with
- The admin is seeded only if NO admin exists yet

---

## 📝 CSV Bulk Import Format

For bulk book import (Admin → Books → Bulk Import):

```csv
isbn,title,authors,publisher,publicationYear,language,numberOfCopies
9780140441895,The Republic,Plato,Penguin,2007,English,3
9780143039990,Crime and Punishment,Fyodor Dostoevsky,Penguin,2003,English,2
```

Authors separated by semicolons for multiple: `Author One;Author Two`

---

Built with ❤️ for Sri Lankan Libraries | SmartLibrary © 2025
=======
# 🚀 SmartLibrary – Library Management System

## 📌 Project Overview

SmartLibrary is a full-featured **web-based Library Management System** designed to digitize and streamline library operations within a single library environment.

The system manages the complete library lifecycle, including **member registration, book cataloging, borrowing & returns, reservations, fine management, inventory tracking, and reporting**.

---

## 🎯 Objectives

- Digitize traditional library operations  
- Automate borrowing and return processes  
- Improve inventory and book tracking efficiency  
- Enhance member management and access control  
- Provide real-time reporting and analytics  
- Support secure and scalable library operations  

---

## 👥 User Roles

### 🛡 Admin
- System configuration and full control  
- Manage librarians and system settings  
- Access all reports and audit logs  

### 📚 Librarian
- Manage books and inventory  
- Handle borrow/return operations  
- Manage reservations and fines  
- Monitor library activity  

### 👤 Member
- Search and browse book catalog  
- Borrow and reserve books  
- View borrowing history and fines  
- Manage membership profile  

---

## 🔐 Key Features

### 🔑 Authentication & Security
- Role-based access control (Admin, Librarian, Member)  
- Secure login system  
- Two-Factor Authentication (2FA)  
- OTP-based verification system  

---

### 📚 Library Operations
- Advanced book catalog management  
- Copy-level inventory tracking  
- Automated borrowing and return system  
- Fine calculation and payment tracking  
- Reservation queue management  

---

### 👥 Membership Management
- Member registration and profiles  
- Membership renewals  
- Fee tracking and validation  

---

### 🔔 Notifications System
- Borrowing reminders  
- Reservation updates  
- Fine notifications  
- Membership expiry alerts  

---

### 📊 Reporting & Analytics
- Financial reports  
- Book usage statistics  
- Inventory analysis  
- Member activity insights  

---

### 🧾 Audit & Logging
- System-wide audit logs  
- Tracking of critical operations  
- Activity history monitoring  

---

## 💡 Key Impact

SmartLibrary is designed to modernize traditional library systems by:

- 📉 Reducing manual work and paperwork  
- ⚡ Improving operational efficiency  
- 📊 Enhancing data-driven decision-making  
- 🔄 Automating core library processes  
- 🏛 Supporting digital transformation in libraries (especially adaptable for Sri Lanka)

---

## 🧠 Skills Demonstrated

- Full-Stack System Design  
- Role-Based Access Control  
- Database Design & Inventory Management  
- Authentication & Security Systems  
- Workflow Automation  
- Reporting & Analytics Design  
- Scalable System Architecture  

---

## 🚀 Future Improvements

- Mobile application integration  
- AI-based book recommendation system  
- Barcode/QR-based book tracking  
- Cloud-based deployment for multi-library support  

>>>>>>> ad1fcca067f8401c5391b30bcd6dfb7f6c1f9c25
