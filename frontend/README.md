# Full-Stack Task Management Platform

## Project Overview
This project is a modern, responsive, full-stack Task Management application designed to demonstrate robust backend engineering capabilities combined with a clean, functional frontend interface. It allows users to register, log in, and manage their daily tasks with full CRUD functionality, optimistic UI updates, and intuitive priority tracking. 

Built for a Mid-Level Backend assessment, the architecture emphasizes secure authentication, clean RESTful conventions, and scalable database interactions through Sequelize.

## Technologies Used
- **Backend:** Node.js, Express.js, Sequelize ORM, MySQL, JWT, Bcrypt.js
- **Frontend:** React, Vite, Tailwind CSS (v4)

---

## Prerequisites
Before you begin, ensure you have the following installed on your machine:
- **Node.js**: (v18 or higher recommended)
- **MySQL Server**: Running locally or remotely.

---

## Local Setup Instructions

The application is split into a separated backend and frontend architecture. You will need to start both environments to interact with the application fully.

### 1. Backend Setup (`/backend`)
First, open a terminal instance and navigate to the backend directory:
```bash
cd backend
```

**Install Dependencies:**
```bash
npm install
```

**Environment Variables:**
Create a `.env` file in the root of the `backend` directory (you can refer to `.env.example`).
```env
DB_NAME=your_database_name
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_HOST=localhost
PORT=3000
JWT_SECRET=your_super_secret_key
```

**Start the Server:**
*Note: Make sure your MySQL server is running and the database matches your `DB_NAME`.* 
```bash
npm start
# or 
node server.js
```
> **Important:** Sequelize is configured to use `sequelize.sync()`. The database tables and associations (`Users` and `Tasks`) will **automatically generate** upon server boot if they do not exist!

### 2. Frontend Setup (`/LeadWebPraxisTask`)
Open a secondary terminal instance and navigate to the frontend directory:
```bash
cd LeadWebPraxisTask
```

**Install Dependencies:**
```bash
npm install
```

**Start the Vite Frontend:**
```bash
npm run dev
```
The UI typically spins up on `http://localhost:5173`. Navigate there in your browser to begin creating tasks!

---

## REST API Endpoints

The backend strictly adheres to REST principles. Cross-origin requests (CORS) are configured to safely communicate with the Vite frontend. 

| Endpoint | Method | Description | Requires Auth (Token) |
|----------|--------|-------------|-----------------------|
| `/api/auth/register` | `POST` | Registers a new user. Expects `email`, `password`. | ❌ No |
| `/api/auth/login` | `POST` | Authenticates user & returns JWT + email. | ❌ No |
| `/api/tasks` | `POST` | Creates a new task assigned to the user. | ✅ Yes |
| `/api/tasks` | `GET` | Retrieves all tasks strictly belonging to the user. | ✅ Yes |
| `/api/tasks/:id` | `PUT` | Updates task status, priority, or details. | ✅ Yes |
| `/api/tasks/:id` | `DELETE` | Permanently deletes a specific task. | ✅ Yes |

---

## Security Measures

This project was built with security top-of-mind, implementing standard backend safety procedures required of mid-level platforms:

- **Password Hashing:** Passwords are never stored in plaintext. They are salted and one-way hashed using `bcryptjs` before insertion into the database to protect user identities.
- **Stateless Authentication (JWT):** Successful logins generate a highly secure JSON Web Token (`jsonwebtoken`). This is passed back to the client and must be attached as a `Bearer` token on subsequent request Headers.
- **Route Protection Middleware:** All `/api/tasks` endpoints are shielded by a custom `verifyToken` Express middleware. It intercepts requests, validates the JWT signature, rejects malformed/expired tokens with strict `401 Unauthorized` responses, and injects the decoded payload into the Request context.
- **Cross-User Data Leakage Prevention:** Database queries on mutable endpoints (`PUT`, `DELETE`) inherently validate that `req.user.id` strictly matches the `userId` of the requested task row. A user physically cannot mutate or observe tasks that belong to other users.
