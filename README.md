# Next.js Admin Dashboard

A full-stack admin dashboard built with **Next.js, React, Material UI, and GraphQL**, featuring authentication, dynamic tables, and interactive charts.

---

## Features

### Authentication
- Login system with protected routes
- Session-based access control

### Dashboard
- Pie Chart (Department Distribution)
- Bar Chart (Monthly Applications)
- Area Chart (User Growth)
- Fully responsive layout

### Custom Table
- Dynamic columns
- Inline filtering
- Sorting
- Pagination
- Column hide/show
- Row selection

### Forms
- Form creation page
- Form data listing page
- Data serialization & management

### UI/UX
- Material UI design
- Fully responsive (mobile + desktop)
- Loading screens (global + page-level)
- Smooth user experience

---

## Tech Stack

- Next.js
- React.js
- GraphQL
- Material UI (MUI)
- Recharts

---

## Project Structure

src/
│
├── app/
│   ├── (protected)/
│   │   ├── Dashboard/
│   │   ├── form/
│   │   ├── formData/
│   │   └── layout.js
│   │
│   ├── page.js
│   ├── layout.js
│   └── providers.js
│
├── components/
│   ├── LoadingScreens/
│   ├── TableStructure/
│   ├── Navbar.js
│   └── ProtectedRoute.js
│
├── lib/
│   ├── apolloClient.js
│   └── auth.js
│
└── data/
    └── users.js

---

## Getting Started

### Clone the repository

git clone https://github.com/RTarunvardhan/nextjs-admin-dashboard.git
cd nextjs-dashboard

---

### Install dependencies

npm install

---

### Run the development server

npm run dev

---

### Open in browser

http://localhost:3000

---

## Demo Login

Username: admin  
Password: admin  

*(Update based on your users.js file)*

---

## Key Highlights

- Custom reusable table component (enterprise-level logic)
- Advanced filtering & pagination
- Responsive dashboard UI
- Clean architecture with reusable components

---

## Future Improvements

- GraphQL backend integration
- Role-based authentication
- Export to Excel / CSV
- Advanced analytics dashboard

---

## Author

**Tarun Vardhan**

GitHub: https://github.com/RTarunvardhan  

---
