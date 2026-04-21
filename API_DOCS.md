# Notification System API Documentation

This document provides exact endpoint definitions, Socket.IO behavior strings, and example `curl` commands to easily test the logic locally.

Base URL: `http://localhost:4000`

---

## 🧪 AI Categorization Test Data

Use the payloads below to verify the keyword-based AI prioritization logic. All examples use `userId: "usr_test"`.

---

### 🔴 HIGH Priority Samples

These contain keywords: `urgent`, `immediately`, `payment failed`, `critical`, `alert`

**Sample 1 — Payment Failed**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"Payment Failed\",\"message\":\"Your payment of $99 has failed. Please update your billing details immediately.\"}"
```

**Sample 2 — Critical System Alert**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"Critical Server Error\",\"message\":\"A critical issue was detected in your production environment. Immediate action required.\"}"
```

**Sample 3 — Urgent Security Alert**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"Security Alert\",\"message\":\"Urgent: An unrecognized login was detected on your account. Please verify immediately.\"}"
```

> Expected `priority` in response: **`"HIGH"`**

---

### 🟡 MEDIUM Priority Samples

These contain keywords: `reminder`, `update`, `status`, `notice`, `pending`

**Sample 4 — Subscription Reminder**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"Subscription Reminder\",\"message\":\"This is a reminder that your Pro plan renews in 3 days.\"}"
```

**Sample 5 — App Update Available**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"App Update Available\",\"message\":\"A new update for the dashboard is available. Please refresh to get the latest features.\"}"
```

**Sample 6 — Order Pending**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"Order Status\",\"message\":\"Your order #4521 is currently pending review by our team. We will notify you shortly.\"}"
```

> Expected `priority` in response: **`"MEDIUM"`**

---

### 🟢 LOW Priority Samples

These contain no special keywords and default to LOW.

**Sample 7 — Welcome Message**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"Welcome!\",\"message\":\"Thanks for joining us. We're glad to have you on board.\"}"
```

**Sample 8 — New Feature Announcement**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"New Feature\",\"message\":\"We just launched dark mode. Check it out in your settings.\"}"
```

**Sample 9 — Weekly Digest**
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d "{\"userId\":\"usr_test\",\"title\":\"Weekly Digest\",\"message\":\"Here is a summary of your account activity for the past week.\"}"
```

> Expected `priority` in response: **`"LOW"`**

---

### Fetch All Test Notifications

After sending the samples above, retrieve all notifications for `usr_test`:
```bash
curl -X GET http://localhost:4000/notifications/usr_test
```

---

## 1. Create a Notification

Ingests a notification payload, assigns it a priority based on AI keyword rules, stores it, and triggers a real-time broadcast via WebSocket.

**Endpoint:** `POST /notifications`  
**Content-Type:** `application/json`

### AI Keyword Rules:
- **HIGH:** contains `urgent`, `immediately`, `payment failed`, `critical`, `alert`
- **MEDIUM:** contains `reminder`, `update`, `status`, `notice`, `pending`
- **LOW:** Does not contain any keywords above.

### Request Body (JSON)
```json
{
  "userId": "usr_123abc",
  "title": "Payment Failed",
  "message": "Your recent payment failed immediately. Please update your billing details."
}
```

### curl Test (HIGH Priority)
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d '{"userId":"usr_123abc", "title":"System Alert", "message":"This is an critical urgent message regarding your server."}'
```

### curl Test (MEDIUM Priority)
```bash
curl -X POST http://localhost:4000/notifications \
-H "Content-Type: application/json" \
-d '{"userId":"usr_123abc", "title":"Status Update", "message":"Just a reminder that your subscription renews tomorrow."}'
```

### Response (201 Created)
```json
{
  "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "userId": "usr_123abc",
  "title": "Status Update",
  "message": "Just a reminder that your subscription renews tomorrow.",
  "priority": "MEDIUM",
  "isRead": false,
  "createdAt": "2026-04-21T07:15:30.000Z"
}
```

---

## 2. Get User Notifications

Fetches all persisted notifications belonging to a specific user id, displayed in descending order so the newest are first.

**Endpoint:** `GET /notifications/:userId`

### curl Test
```bash
curl -X GET http://localhost:4000/notifications/usr_123abc
```

### Response (200 OK)
```json
[
  {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "userId": "usr_123abc",
    "title": "Status Update",
    "message": "Just a reminder that your subscription renews tomorrow.",
    "priority": "MEDIUM",
    "isRead": false,
    "createdAt": "2026-04-21T07:15:30.000Z"
  }
]
```

---

## 3. Mark Notification as Read/Unread

Updates the read status (`isRead`) flag on a specific notification.

**Endpoint:** `PATCH /notifications/:id/read`  
**Content-Type:** `application/json`

### Request Body (JSON)
```json
{
  "isRead": true
}
```

### curl Test
*(Make sure to replace the UUID below with an actual `id` returned from the POST or GET requests)*
```bash
curl -X PATCH http://localhost:4000/notifications/f47ac10b-58cc-4372-a567-0e02b2c3d479/read \
-H "Content-Type: application/json" \
-d '{"isRead": true}'
```

### Response (200 OK)
```json
{
  "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "userId": "usr_123abc",
  "title": "Status Update",
  "message": "Just a reminder that your subscription renews tomorrow.",
  "priority": "MEDIUM",
  "isRead": true,
  "createdAt": "2026-04-21T07:15:30.000Z"
}
```

---

## 4. Testing WebSockets (Real-Time Push)

To test the Socket.IO integration, you'll need a WebSocket client. Tools like **Postman** (WebSocket mode), **Firecamp**, or writing a tiny frontend HTML file work great.

1. **Connect:** Setup connection to `ws://localhost:4000` (or `http` depending on your client)
2. **Setup Listeners:** Begin listening for the event named `new_notification`.
3. **Join User Room:** Send the event `"join"` with the message `"usr_123abc"`. This securely registers you to that user's notification pipeline.
4. **Trigger Push:** Now, while keeping the socket connection open, run the `POST /notifications` REST API via curl or Postman with `"userId": "usr_123abc"`.
5. **Verify:** You will immediately instantly see the resulting Prisma JSON payload pushed asynchronously over your connected WebSocket.
