# Fullstack Task Management App

A modern, scalable full-stack application for managing tasks with role-based access control.

## 🚀 Features

### Backend (Node.js/Express/MongoDB)
- **User Authentication**: 
  - Register & Login natively using JWT, alongside `bcryptjs` for hashing passwords.
  - **Google OAuth Supported**: Users can seamlessly authenticate via Google. Using `@react-oauth/google` to exchange credentials.
  - **Strong Passwords Enforced**: Passwords must meet strict criteria (8+ length, caps, numbers, symbols) checked automatically using `express-validator`.
- **Role-Based Access Control**: Differentiates between regular `user` and `admin` roles.
- **CRUD Operations**: Complete Task management APIs (Create, Read, Update, Delete) linked specifically to the logged-in user.
- **API Documentation**: Detailed Swagger OpenAPI definition included (`swagger.yaml`). Serve that file in Swagger UI or import to Postman!
- **Error Handling**: Graceful, structured error reporting for the client to consume predictably.

### Frontend (React + Vite + Typescript)
- **Secure Access**: Protected dashboard route enforced via React Router and JWT checks.
- **Rich Aesthetics**: Custom-built CSS utilizing glassmorphism and modern visual hierarchy.
- **Task Dashboard**: Dynamic listing, instant status toggles, deletion, and addition of new tasks.
- **Error/Success Feedback**: Visual feedback for registration and API calls.

---

## 🏗 Project Architecture

### Backend Stack
- **Node.js + Express**: Scalable event-driven core API router.
- **Mongoose / MongoDB**: Highly flexible, document-based NoSQL database choice facilitating rapid iterations and nested documents if needed in the future.
- **JSON Web Tokens (JWT)**: Stateless authorization for optimal scaling.

### Frontend Stack
- **React (Vite+TS)**: Ultra-fast compilation and strong typing for frontend integrity.
- **Axios**: Efficient HTTP client configured with JWT interceptors.

---

## 📈 Scalability & Deployment Note

If this application were entirely productionized to handle large-scale traffic:

1. **Microservices Architecture**: The `Auth` and `Tasks` domains could be modularized into distinct microservices via message brokers (e.g., RabbitMQ or Kafka), allowing independent scaling of the authorization server versus data operations.
2. **Caching**: Implementing **Redis** caching on the `GET /tasks` endpoint would significantly reduce database reads for users actively switching between views, mitigating database bottleneck load during high traffic bursts.
3. **Database Sharding/Clustering**: Using MongoDB Atlas to deploy read-replicas could disperse read-traffic globally.
4. **Containerization & Orchestration**: Containerizing both the frontend and backend with **Docker**, managed via **Kubernetes**, would automate vertical/horizontal pod scaling based on real-time API CPU memory utilization.
5. **Load Balancing**: Placing an Nginx or AWS ALB (Application Load Balancer) in front of the application nodes ensures user requests are evenly distributed to healthy instances without lag.

---

## 🛠 Setup Instructions

### Environment Configurations
Backend needs an `.env` file at `backend/.env` with:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/backend_dev_db
JWT_SECRET=supersecret12345
NODE_ENV=development
```

### Start Backend
1. Open a terminal and navigate to: `backend/`
2. Run `npm run dev` (Ensure `ts-node` and `nodemon` are available, or compile using `tsc` then `node dist/index.js`)

*(Note: Requires a local instance of MongoDB running on port 27017, or a hosted Atlas URI).*

### Start Frontend
1. Open a terminal and navigate to: `frontend/`
2. Run `npm run dev`
3. Access the application visually at `http://localhost:5173`

---

## 🗂 API Documentation
To invoke APIs in Postman, import the `/backend/swagger.yaml` file natively or visit `http://localhost:5000/api-docs` directly when the server is running to view the interactive UI.
