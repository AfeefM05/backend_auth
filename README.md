# TaskFlow — Fullstack Task Management App

A production-ready, scalable full-stack application for task management with JWT authentication, Google OAuth, role-based access control, and a modern React UI.

---

## 🚀 Features

### Backend (Node.js + Express + MongoDB)
| Feature | Details |
|---|---|
| **JWT Authentication** | Register & login with bcrypt-hashed passwords; tokens expire in 30 days |
| **Google OAuth** | Sign in with Google via `POST /api/v1/auth/google` |
| **Strong Password Policy** | Enforced server-side: 8+ chars, uppercase, lowercase, digit, special symbol |
| **Role-Based Access** | `user` and `admin` roles; admin-only routes protected by middleware |
| **Task CRUD** | Create, Read, Update, Delete tasks — each tied to the authenticated user |
| **Pagination** | `GET /tasks?page=1&limit=10` returns paginated results with metadata |
| **Data Ownership** | Users can only access/modify their own tasks; no cross-user data leaks |
| **Consistent Error Format** | All errors return `{ success: false, message: "..." }` |
| **Input Validation** | `express-validator` on registration, login, and task creation |
| **API Documentation** | Swagger UI at `/api-docs` with full OpenAPI 3.0 spec |
| **Central Error Handler** | Global middleware catches unhandled errors; hides stack traces in production |
| **Automated Tests** | Jest + Supertest covering auth, CRUD, RBAC, ownership, validation |
| **Docker Ready** | Dockerfile included for containerized deployment |

### Frontend (React + Vite + TypeScript)
| Feature | Details |
|---|---|
| **Protected Routes** | React Router redirects unauthenticated users to `/login` |
| **Register & Login** | Forms with error/success feedback connected to backend APIs |
| **Task Dashboard** | Create, edit, delete, and toggle task status (pending → in-progress → completed) |
| **Glassmorphism UI** | Modern dark theme with Inter font, glass panels, smooth hover animations |
| **JWT Persistence** | Token stored in localStorage; user stays logged in after refresh |
| **Role Badge** | Visual admin/user role indicator on the dashboard |

---

## 🏗 Project Structure

```
backend-dev/
├── backend/
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # Business logic (auth, tasks)
│   │   ├── middleware/      # auth, role, error handlers
│   │   ├── models/          # Mongoose schemas (User, Task)
│   │   ├── routes/          # Express route definitions
│   │   ├── __tests__/       # Jest + Supertest test suite
│   │   ├── app.ts           # Express app factory
│   │   └── index.ts         # Server entry point
│   ├── swagger.yaml         # OpenAPI 3.0 spec
│   ├── Dockerfile           # Production container
│   ├── .env.example         # Environment variable template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Login, Register, Dashboard, TaskForm, TaskList
│   │   ├── App.tsx           # Router & protected routes
│   │   ├── main.tsx          # Vite entry point
│   │   └── index.css         # Global styles
│   ├── index.html
│   └── package.json
└── README.md
```

---

## 🛠 Setup Instructions

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB Atlas** account (free tier works) or local MongoDB

### 1. Clone & Install

```bash
git clone https://github.com/your-username/backend-dev.git
cd backend-dev

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure Environment Variables

Copy the example and fill in your values:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/backend_dev_db?retryWrites=true&w=majority
JWT_SECRET=your_strong_random_secret
NODE_ENV=development
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### 3. Start the Backend

```bash
cd backend
npm run dev
```
Server starts at `http://localhost:5000`. API docs at `http://localhost:5000/api-docs`.

### 4. Start the Frontend

```bash
cd frontend
npm run dev
```
UI available at `http://localhost:5173`.

### 5. Run Tests

```bash
cd backend
npm test
```

Tests cover: registration, login, profile, password validation, CRUD, pagination, RBAC, data ownership.

---

## 📜 API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | No | Register new user |
| POST | `/api/v1/auth/login` | No | Login & get JWT |
| POST | `/api/v1/auth/google` | No | Google OAuth login |
| GET | `/api/v1/auth/profile` | JWT | Get current user profile |

### Tasks
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/tasks?page=1&limit=10` | JWT | Get user's tasks (paginated) |
| POST | `/api/v1/tasks` | JWT | Create a task |
| GET | `/api/v1/tasks/:id` | JWT | Get single task |
| PUT | `/api/v1/tasks/:id` | JWT | Update a task |
| DELETE | `/api/v1/tasks/:id` | JWT | Delete a task |
| GET | `/api/v1/tasks/all` | JWT + Admin | Get all tasks (admin only) |

### Response Format
```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "message": "Error description" }
```

---

## 🗂 API Documentation

- **Swagger UI**: Visit `http://localhost:5000/api-docs` when the server is running
- **Postman**: Import `backend/swagger.yaml` directly into Postman as an OpenAPI collection

---

## 🛡️ Security Practices

- **Passwords**: Hashed with bcrypt (10 rounds); never returned in any API response
- **JWT**: Stored server-side secret in `.env`; tokens expire after 30 days
- **Validation**: All inputs validated via `express-validator` before reaching controllers
- **RBAC**: Admin-only routes protected by `roleMiddleware`; unauthorized access returns 403
- **Data Isolation**: Task queries filter by `user._id`; cross-user access returns 403
- **Error Handling**: Central error middleware prevents stack trace leaks in production

---

## 📈 Scalability & Deployment Note

This project is structured for easy scaling to production:

1. **Microservices**: The `Auth` and `Tasks` modules are cleanly separated into distinct routes/controllers. They can be extracted into independent services communicating via **RabbitMQ** or **Kafka** message brokers, allowing each to scale independently.

2. **Redis Caching**: High-traffic reads like `GET /tasks` can be cached with **Redis** using a TTL-based invalidation strategy. This reduces MongoDB load by 80%+ for repeat queries and improves response times from ~50ms to <5ms.

3. **Database Scaling**: MongoDB Atlas supports **read replicas** and **sharding**. For this schema, sharding on `user` field distributes task data evenly across shards.

4. **Docker & Kubernetes**: A `Dockerfile` is included. In production, deploy with **Kubernetes** for:
   - Horizontal Pod Autoscaling (HPA) based on CPU/memory
   - Rolling updates with zero downtime
   - Health checks via the `GET /` endpoint

5. **Load Balancing**: Place **Nginx** or **AWS ALB** in front of multiple app instances. JWT's stateless nature means any instance can handle any request — no sticky sessions needed.

6. **Logging**: Integrate **Winston** or **Pino** for structured JSON logging, shipped to **ELK Stack** or **CloudWatch** for centralized monitoring.

---

## 🐳 Docker Deployment

```bash
cd backend

# Build the image
docker build -t taskflow-api .

# Run the container
docker run -p 5000:5000 --env-file .env taskflow-api
```

---

## 🧪 Test Coverage

The test suite (`src/__tests__/api.test.ts`) validates:

| Category | Tests |
|---|---|
| Registration | Valid signup, duplicate email, weak password, missing fields, invalid email |
| Login | Valid login, wrong password, non-existent user |
| Profile | Authenticated access, no token, invalid token |
| Task CRUD | Create, read (single + paginated), update, delete |
| Validation | Missing title returns 400, unauthenticated returns 401 |
| RBAC | Admin can access `/tasks/all`, normal user gets 403 |
| Data Ownership | User cannot read/update/delete another user's tasks |

Run with: `cd backend && npm test`

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Backend Runtime | Node.js + Express 5 |
| Language | TypeScript |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcrypt + Google OAuth |
| Validation | express-validator |
| API Docs | Swagger UI (OpenAPI 3.0) |
| Frontend | React 19 + Vite 8 + TypeScript |
| HTTP Client | Axios |
| Styling | Vanilla CSS (glassmorphism) |
| Testing | Jest + Supertest |
| Containerization | Docker |
