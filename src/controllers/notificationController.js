import prisma from '../prisma/client.js';
import { determinePriority } from '../services/aiService.js';
import { getIO } from '../sockets/index.js';

/**
 * Create a new notification
 * @route POST /notifications
 */
async function createNotification(req, res, next) {
    try {
        const { userId, title, message } = req.body;

        if (!userId || !title || !message) {
            const err = new Error('Missing required fields: userId, title, message');
            err.statusCode = 400;
            throw err;
        }

        // AI prioritization via Gemini 1.5 Flash
        const priority = await determinePriority(title, message);

        // Save to Database
        const newNotification = await prisma.notification.create({
            data: {
                userId,
                title,
                message,
                priority
            }
        });

        // Real-time Push via Socket.IO
        const io = getIO();
        io.to(userId).emit('new_notification', newNotification);

        return res.status(201).json(newNotification);
    } catch (error) {
        next(error);
    }
}

/**
 * Fetch all notifications for a given user
 * @route GET /notifications/:userId
 */
async function getNotifications(req, res, next) {
    try {
        const { userId } = req.params;

        const notifications = await prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });

        return res.status(200).json(notifications);
    } catch (error) {
        next(error);
    }
}

/**
 * Mark notification as read or unread
 * @route PATCH /notifications/:id/read
 */
async function updateNotificationStatus(req, res, next) {
    try {
        const { id } = req.params;
        const { isRead } = req.body;

        if (typeof isRead !== 'boolean') {
            const err = new Error('isRead field must be a boolean');
            err.statusCode = 400;
            throw err;
        }

        const updatedNotification = await prisma.notification.update({
            where: { id },
            data: { isRead }
        });

        return res.status(200).json(updatedNotification);
    } catch (error) {
        // usually Prisma throws an error if record not found
        if (error.code === 'P2025') {
            const err = new Error('Notification not found');
            err.statusCode = 404;
            return next(err);
        }
        next(error);
    }
}

export {
    createNotification,
    getNotifications,
    updateNotificationStatus
};
