import { Router } from 'express';
import * as auth from '../controllers/auth.controller';
import * as users from '../controllers/users.controller';
import * as pins from '../controllers/pins.controller';
import * as chat from '../controllers/chat.controller';
import * as ratings from '../controllers/ratings.controller';
import * as payments from '../controllers/payments.controller';
import { authenticate, requireB2B } from '../middleware/auth';

const router = Router();

// Health
router.get('/health', (req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// Auth
router.post('/auth/send-otp', auth.sendOtp);
router.post('/auth/verify-otp', auth.verifyOtp);
router.post('/auth/refresh', auth.refresh);
router.post('/auth/logout', auth.logout);

// Users (Protected)
router.get('/users/:id', authenticate, users.getProfile);
router.put('/users/me', authenticate, users.updateProfile);
router.get('/users/me/safety-contacts', authenticate, users.getSafetyContacts);
router.post('/users/me/safety-contacts', authenticate, users.addSafetyContact);
router.get('/users/me/roster', authenticate, requireB2B, users.getLaborRoster);
router.post('/users/me/roster', authenticate, requireB2B, users.createLaborRoster);

// Pins
router.post('/pins', authenticate, pins.createPin);
router.get('/pins/nearby', pins.getNearbyPins);
router.get('/pins/mine', authenticate, pins.getMyPins);
router.get('/pins/:id', pins.getPinById);
router.patch('/pins/:id/close', authenticate, pins.closePin);

// Chats (Protected)
router.post('/chats', authenticate, chat.initiateChat);
router.get('/chats', authenticate, chat.getMyChats);
router.get('/chats/:chatId/messages', authenticate, chat.getChatMessages);

// Ratings (Protected)
router.post('/ratings', authenticate, ratings.createRating);
router.get('/ratings/user/:userId', ratings.getUserRatings);

// Payments (Protected)
router.post('/payments/bump', authenticate, payments.createBumpOrder);
router.post('/payments/bump/verify', authenticate, payments.verifyBumpPayment);
router.post('/payments/subscription', authenticate, payments.createSubscription);
router.get('/payments/subscription/status', authenticate, payments.getSubscriptionStatus);

export default router;
