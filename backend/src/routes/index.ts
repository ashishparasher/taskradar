import { Router } from 'express';
import * as authController from '../controllers/authController';
import * as pinController from '../controllers/pinController';
import * as userController from '../controllers/userController';
import { verifyToken } from '../middleware/auth';
import rateLimit from 'express-rate-limit';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 OTP requests per window
});

router.post('/auth/otp', authLimiter, authController.requestOtp);
router.post('/auth/verify', authController.verifyOtpAndRegister);

router.post('/pins/create', verifyToken, pinController.createPin);
router.get('/pins/nearby', pinController.getNearbyPins);

router.get('/user/profile', verifyToken, userController.getProfile);
router.delete('/user/delete', verifyToken, userController.deleteAccount);

import * as dealsController from '../controllers/dealsController';

router.post('/deals/create', verifyToken, dealsController.createDeal);
router.post('/deals/:dealId/handshake', verifyToken, dealsController.handshakeDeal);
router.get('/deals/:dealId/messages', verifyToken, dealsController.getDealMessages);

import * as ratingsController from '../controllers/ratingsController';

router.post('/ratings/create', verifyToken, ratingsController.createRating);
router.get('/ratings/user/:userId', verifyToken, ratingsController.getRatingsForUser);
router.post('/user/verify', verifyToken, ratingsController.verifyIdentityStub);

import * as paymentController from '../controllers/paymentController';

router.post('/payments/create-order', verifyToken, paymentController.createOrder);
router.post('/payments/webhook', paymentController.verifyWebhook);

export default router;
