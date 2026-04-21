import { Router } from 'express';
import { 
    createNotification, 
    getNotifications, 
    updateNotificationStatus 
} from '../controllers/notificationController.js';

const router = Router();

// Create/Send notification
router.post('/', createNotification);

// Get notifications for a user
router.get('/:userId', getNotifications);

// Mark read/unread
router.patch('/:id/read', updateNotificationStatus);

export default router;
