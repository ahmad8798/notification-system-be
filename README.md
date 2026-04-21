# AI-Powered Real-Time Notification System

A backend system that ingests notifications, classifies them using Google Gemini AI, persists them to PostgreSQL, and pushes them to connected clients in real-time via WebSockets.

---

## Project Overview

This system exposes a REST API to create and manage notifications. When a notification is submitted, it is passed through an AI classification layer (Google Gemini 2.5 Flash Lite) which automatically assigns a **priority** (HIGH / MEDIUM / LOW), a **category** (e.g. Finance, Security, System), and a **rationale** explaining the classification. The notification is then saved to PostgreSQL and instantly emitted to the relevant user over a persistent Socket.IO connection.

**Core capabilities:**
- Real-time push delivery via Socket.IO (user-specific rooms)
- AI-driven priority and category tagging on every notification
- REST API for CRUD-level notification management
- PostgreSQL persistence via Prisma ORM

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ESM) |
| Framework | Express.js |
| Real-time | Socket.IO |
| AI | Google Gemini 2.5 Flash Lite (`@google/genai`) |
| Database | PostgreSQL |
| ORM | Prisma |
| Config | dotenv |

---

## ⚠️ Setup Instructions

### 1. Clone the repository
```bash
git clone <repo-url>
cd notification_system_be
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables

> **Important:** Create a `.env` file in the project root and paste the values provided in the submission email. The submission email contains the pre-configured `DATABASE_URL` and `GEMINI_API_KEY` required to run the project.

```bash
# Create the file
touch .env   # or manually create .env in the root folder
```

Paste the following structure and fill in the values from the email:

```env
PORT=4000
DATABASE_URL=<paste from submission email>
GEMINI_API_KEY=<paste from submission email>
```

See `.env.example` in the repo for reference.

### 4. Set up the database

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 5. Start the server

```bash
npm run dev
```

Server runs at **`http://localhost:4000`**

---

## Architecture Overview

```
POST /notifications
       │
       ▼
notificationController.js
       │
       ├──► aiService.js (Gemini 2.5 Flash Lite)
       │         └── returns { priority, category, rationale }
       │
       ├──► Prisma → PostgreSQL
       │         └── persists notification record
       │
       └──► Socket.IO → io.to(userId).emit('new_notification', record)
                         └── pushes to all clients in that user's room
```

### Directory structure

```
src/
├── controllers/       # Request handlers (create, fetch, update)
├── routes/            # Express router definitions
├── services/
│   └── aiService.js   # Gemini AI classification logic
├── prisma/
│   └── client.js      # Prisma singleton client
├── sockets/
│   └── index.js       # Socket.IO setup and room management
├── utils/
│   └── errorHandler.js# Express error middleware
└── index.js           # App entry point
```

### Real-time flow

1. Client connects to Socket.IO and emits `join` with their `userId`
2. Server places the socket into a room named after `userId`
3. On `POST /notifications`, after AI classification and DB persistence, the server emits `new_notification` to that room only
4. All connected clients for that user receive the notification instantly

---

## AI Approach

Each incoming notification (title + message) is sent to **Gemini 2.5 Flash Lite** with a structured prompt that constrains the model to return a JSON object with three fields:

```json
{
  "priority": "HIGH | MEDIUM | LOW",
  "category": "Finance | Security | System | ...",
  "rationale": "One sentence explaining the classification"
}
```

**Priority rules given to the model:**
- `HIGH` — urgent actions, failures, security issues, immediate attention needed
- `MEDIUM` — reminders, updates, status changes, non-urgent notices
- `LOW` — general info, announcements, welcome messages

If the Gemini API call fails, the system gracefully falls back to `LOW / General` and marks `aiRationale` as `"AI classification unavailable."` — the notification is always delivered regardless.

---

## Notification Model

```js
{
  id          // UUID
  userId      // string — identifies the recipient
  title       // string
  message     // string
  priority    // "HIGH" | "MEDIUM" | "LOW"   ← AI assigned
  category    // string                       ← AI assigned (e.g. "Finance")
  aiRationale // string                       ← AI explanation
  isRead      // boolean, default false
  createdAt   // ISO timestamp
}
```

---

## API Endpoints & Testing

Use **Postman**, **Insomnia**, or any REST client. Set `Content-Type: application/json` on all POST/PATCH requests.

Base URL: `http://localhost:4000`

---

### `POST /notifications` — Create a notification

**Request body:**
```json
{
  "userId": "string",
  "title": "string",
  "message": "string"
}
```

**Response (201):**
```json
{
  "id": "e3b0c442-98fc-1c14-9afb-e4d72dc91234",
  "userId": "usr_01",
  "title": "Payment Failed",
  "message": "Your payment of $99 failed. Please update your billing info.",
  "priority": "HIGH",
  "category": "Finance",
  "aiRationale": "Classified as HIGH Finance due to a payment failure requiring immediate billing action.",
  "isRead": false,
  "createdAt": "2026-04-21T14:00:00.000Z"
}
```

---

#### 🔴 HIGH Priority Examples

**Payment failure**
```json
{
  "userId": "usr_01",
  "title": "Payment Failed",
  "message": "Your payment of $99 has failed. Please update your billing details immediately."
}
```

**Security breach**
```json
{
  "userId": "usr_01",
  "title": "Security Alert",
  "message": "Urgent: An unrecognized login was detected on your account from a new device. Verify immediately."
}
```

**Critical system error**
```json
{
  "userId": "usr_01",
  "title": "Critical Server Error",
  "message": "Your production environment is down. Immediate action is required to restore service."
}
```

---

#### 🟡 MEDIUM Priority Examples

**Subscription reminder**
```json
{
  "userId": "usr_01",
  "title": "Subscription Renewal Reminder",
  "message": "Your Pro plan renews in 3 days. No action needed unless you'd like to make changes."
}
```

**App update notice**
```json
{
  "userId": "usr_01",
  "title": "App Update Available",
  "message": "A new update for the dashboard is available. Please refresh to get the latest features and fixes."
}
```

**Order status change**
```json
{
  "userId": "usr_01",
  "title": "Order Status Update",
  "message": "Your order #4521 has been shipped and is expected to arrive by Thursday."
}
```

---

#### 🟢 LOW Priority Examples

**Welcome message**
```json
{
  "userId": "usr_01",
  "title": "Welcome to the Platform!",
  "message": "Thanks for joining us. Explore your dashboard to get started."
}
```

**New feature announcement**
```json
{
  "userId": "usr_01",
  "title": "Dark Mode is Here",
  "message": "We just launched dark mode across the app. You can enable it in your display settings."
}
```

**Weekly digest**
```json
{
  "userId": "usr_01",
  "title": "Your Weekly Summary",
  "message": "Here is a summary of your account activity for the past week. Everything looks good."
}
```

---

### `GET /notifications/:userId` — Fetch all notifications for a user

```
GET http://localhost:4000/notifications/usr_01
```

Returns all notifications ordered newest first.

---

### `PATCH /notifications/:id/read` — Toggle read status

**Request body:**
```json
{
  "isRead": true
}
```

```
PATCH http://localhost:4000/notifications/<notification-id>/read
```

---

### `GET /` — Health check

```
GET http://localhost:4000/
```

Response:
```json
{ "status": "Notification System BE is running" }
```

---

## Testing WebSocket (Real-Time)

Use **Postman** WebSocket mode or any Socket.IO client:

1. Connect to `http://localhost:4000`
2. Listen for event: `new_notification`
3. Emit event `join` with value `usr_01`
4. Fire a `POST /notifications` request with `userId: "usr_01"`
5. The populated notification (with AI fields) will appear on the socket immediately

---

## Assumptions

- **No authentication** — `userId` is trusted from the request body. A real system would derive it from a JWT.
- **AI is non-blocking for delivery** — if Gemini classification fails, the notification is still saved and emitted with safe defaults.
- **Single server instance** — Socket.IO rooms work without a Redis adapter in a single-process setup.
- **Gemini API key is required** — without a valid key, all notifications fall back to `LOW / General`.

---

## Improvements / Future Work

- **Authentication** — JWT middleware to validate `userId` from token
- **Re-classification endpoint** — `PATCH /notifications/:id/reclassify` to retry AI for failed records
- **Pagination** — `limit` / `offset` query params on the fetch endpoint
- **Rate limiting** — throttle notification creation to prevent abuse
- **Redis adapter** — required for scaling Socket.IO across multiple processes
- **Webhook support** — allow external services to trigger notifications via signed payloads
