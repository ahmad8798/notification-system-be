# AI-Powered Real-Time Notification System

A minimal, production-like backend system designed to handle real-time notifications with lightweight keyword-based AI prioritization. Built using Node.js, Express, Socket.IO, PostgreSQL, and Prisma.

## Architecture Overview

The system features:
1. **REST API**: Ends for creating notifications, getting user notifications, and updating read status.
2. **AI Prioritization Layer**: Intercepts incoming notifications. A service (`aiService.js`) assigns a `HIGH`, `MEDIUM`, or `LOW` priority based on keyword content analysis before reaching the database.
3. **Database (PostgreSQL via Prisma)**: Persists all notifications with indexes on `userId` to handle lookup efficiency.
4. **WebSocket Server (Socket.IO)**: Manages real-time emission. Handshakes a user ID, joining them to an isolated socket room to limit broadcast noise, ensuring they only get relevant notifications.

### Assumptions
- **Authentication:** To keep the system simple and focused on the core assignments, full robust authentication (e.g., JWT guards) is assumed to exist upstream (in an API Gateway or user service). Here `userId` is trusted from the client payload.
- **AI Logic:** Instead of a resource-heavy LLM implementation, the system depends on an efficient keyword tokenizer logic running synchronously.
- **UUID:** `id` field generates via standard UUID string format.

## Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL running locally or remotely

### 1. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root folder (or use the one provided) and configure your database string:
```bash
PORT=4000
DATABASE_URL="postgresql://user:password@localhost:5432/notifications_db?schema=public"
```

### 3. Database Setup (Prisma)
With PostgreSQL running, push the Prisma schema to create the schema and generate the Prisma Client:
```bash
npx prisma generate
npx prisma db push
```

### 4. Running the Application
Start in development mode (using nodemon):
```bash
npm run dev
```

The server will spin up on `http://localhost:4000` (or `PORT` from `.env`).

## APIs

### 1. Create Notification
- `POST /notifications`
- Evaluates AI Priority, saves to DB, then pushes to WebSocket `userId` room.
```json
{
  "userId": "user_123",
  "title": "Payment Failed",
  "message": "Your recent payment failed immediately."
}
```

### 2. Get Notifications
- `GET /notifications/:userId`
- Retrieves all notifications in descending order of creation.

### 3. Mark Notification as Read/Unread
- `PATCH /notifications/:id/read`
```json
{
  "isRead": true
}
```

## Socket.IO Events
- **Connect**: Connect to `http://localhost:4000`
- **Emit `join`**: Have the client emit `'join', 'user_123'` to enter their notification room.
- **Listen `new_notification`**: Intercept events dispatched by the REST API creation endpoint. 
