# ⚙️ SyncSaS AI Task Manager – Backend

The backend of **SyncSaS AI Task Manager** handles authentication, API requests, database operations, task management, and application security.

Built using Node.js, Express.js, and MongoDB, it provides a secure REST API for the frontend application.

## ✨ Features

- 🔐 User Registration and Login
- 🛡️ JWT-Based Authentication
- 🔒 Password Hashing using bcrypt
- 👤 User Authentication and Authorization
- 📋 RESTful API Architecture
- ✅ Request Validation using Express Validator
- 🚦 Rate Limiting for Authentication Routes
- ❌ Centralized Error Handling
- 🗄️ MongoDB Database Integration
- 🤖 AI-Powered Task Features (Planned)

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript Runtime |
| Express.js | Backend Framework |
| MongoDB | Database |
| Mongoose | Database Modeling |
| JWT | Authentication |
| bcrypt | Password Hashing |
| Express Validator | Input Validation |
| CORS | Cross-Origin Resource Sharing |
| dotenv | Environment Variables |
| express-rate-limit | API Rate Limiting |

## 📁 Project Structure

```text
backend/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   └── taskController.js
│
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
│
├── models/
│   ├── User.js
│   └── Task.js
│
├── routes/
│   ├── authRoutes.js
│   └── taskRoutes.js
│
├── utils/
│
├── .env
├── .gitignore
├── package.json
└── server.js
```

*Adjust this structure according to your actual backend files.*

## ⚙️ Installation and Setup

### 1. Navigate to Backend

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the backend root directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_secret_key
NODE_ENV=development
```

**Important:** Never upload your `.env` file or expose your JWT secret or database credentials on GitHub.

### 4. Start the Backend Server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The backend will normally run at:

```text
http://localhost:5000
```

## 🔗 API Endpoints

### Authentication Routes

Base URL:

```text
/api/auth
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login an existing user |

### Registration Request

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login Request

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Task Routes

The following are intended endpoints; update them to match the actual implementation.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all user tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a specific task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## 🔐 Authentication and Security

The backend uses JSON Web Tokens (JWT) to protect private API routes.

Authentication process:

1. User registers an account.
2. Password is hashed before database storage.
3. User logs in with valid credentials.
4. Backend generates a JWT.
5. Client receives the authentication token.
6. Protected routes verify the token before processing requests.

## 🧪 Testing

Test API endpoints using:

- Postman
- Thunder Client
- Browser Developer Tools

Verify the following:

- User registration
- User login
- Invalid login credentials
- JWT token generation
- Protected route access
- Input validation
- Error responses
- Authentication rate limiting

## 🚀 Development Roadmap

- [x] Express server setup
- [x] Authentication route configuration
- [ ] Complete registration and login testing
- [ ] Verify JWT authentication middleware
- [ ] Complete task CRUD APIs
- [ ] Task ownership authorization
- [ ] Comprehensive API testing
- [ ] AI-powered task management
- [ ] Production deployment

Update the checklist as features are implemented and verified.

## 👨‍💻 Author

**Your Name**

## 📄 License

Developed for educational and personal development purposes.
