import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';

import notificationRoutes from './routes/notificationRoutes.js';
import errorHandler from './utils/errorHandler.js';
import { setupSockets } from './sockets/index.js';

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Socket.io initialization
setupSockets(server);

// Routes
app.use('/notifications', notificationRoutes);

// Healthcheck
app.get('/', (req, res) => {
    res.json({ status: 'Notification System BE is running' });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
