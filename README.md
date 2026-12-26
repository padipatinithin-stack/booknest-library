# 📚 BOOKNEST – Library Management System

A full-stack Library Management System developed using React, Node.js, Express.js, and MongoDB.

## 📌 Project Overview

BOOKNEST is a web-based application designed to simplify library operations. It provides separate dashboards for administrators and customers to manage books, borrowing activities, reservations, fines, and reports.

## ✨ Features

### 👨‍💼 Admin Features
- Admin login and authentication
- Admin dashboard with statistics
- Add, view, update, and delete books
- Manage customer details
- View and manage borrowing records
- View fine records
- Manage book reservations
- Generate and download PDF and Excel reports

### 👤 Customer Features
- Customer registration and login
- Browse and search books
- Filter books
- Borrow and return books
- View borrowing history
- View fines
- Reserve books
- Cancel reservations
- Update profile
- Change password

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| CSS | User Interface Styling |
| Node.js | Backend Runtime |
| Express.js | Backend Framework |
| MongoDB | Database |
| Mongoose | Database Modeling |
| JWT | Authentication |
| Axios | API Requests |
| jsPDF | PDF Report Generation |
| XLSX | Excel Report Generation |

## 📁 Project Structure

```text
BOOK NEST/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── frontend/
│   └── src/
├── app.js
├── server.js
├── package.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project

```bash
cd "BOOK NEST"
```

### 3. Install Backend Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Do not upload your `.env` file to GitHub.

### 5. Start the Backend

```bash
npm run dev
```

### 6. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔐 Authentication

The application uses JSON Web Tokens (JWT) for authentication and supports separate admin and customer access.

## 📊 Reports

Administrators can generate and download:
- Book Inventory Report
- Borrowing Records Report
- Fine Report
- Customer Report
- Reservation Report

## 🚀 Future Enhancements

- Online deployment
- Email notifications
- Advanced analytics
- Improved reservation management

## 👨‍💻 Project Information

**Project Name:** BOOKNEST – Library Management System

**Project Type:** Full Stack Web Development

**Database:** MongoDB

---

⭐ Thank you for visiting BOOKNEST!
