# SmartQueue – Online Clinic Queue Management System

SmartQueue is a web-based clinic queue management system that allows patients to book appointments online and track their queue status. It helps doctors and receptionists manage daily appointments efficiently.

## Features

- Patient Registration and Login
- JWT Authentication
- Role-Based Access Control
- Clinic Management
- Doctor Management
- Online Appointment Booking
- Automatic Token Generation
- Live Queue Tracking
- Patients Ahead Count
- Patient Dashboard
- Doctor Dashboard
- Reception Dashboard
- Walk-in Patient Registration
- Appointment Cancellation
- Appointment Completion
- Notifications

## Tech Stack

**Frontend**

- React.js
- HTML
- CSS
- Tailwind CSS

**Backend**

- Node.js
- Express.js

**Database**

- MongoDB

**Authentication**

- JSON Web Token (JWT)
- bcrypt

## Project Setup

### 1. Clone Repository

```bash
git clone https://github.com/prachishinde-sys/SmartQueue.git
cd SmartQueue
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server` folder.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

### 5. Start Backend

Inside the `server` folder:

```bash
npm run dev
```

### 6. Start Frontend

Open another terminal in the main project folder:

```bash
npm run dev
```

## Project Purpose

SmartQueue aims to reduce waiting time and simplify clinic appointment and queue management through an online system.

## Author

Prachi Shinde

## GitHub

https://github.com/prachishinde-sys/SmartQueue
