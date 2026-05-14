
# 📚 SmartLibrary — Library Management System

A full-featured, production-ready MERN stack library management system built for Sri Lankan libraries. Supports Admin, Librarian, and Member roles with complete workflows for cataloging, borrowing, fines (LKR), reservations, memberships, reports, and more.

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


