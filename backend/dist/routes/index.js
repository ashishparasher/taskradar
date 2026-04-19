"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth = __importStar(require("../controllers/auth.controller"));
const users = __importStar(require("../controllers/users.controller"));
const pins = __importStar(require("../controllers/pins.controller"));
const chat = __importStar(require("../controllers/chat.controller"));
const ratings = __importStar(require("../controllers/ratings.controller"));
const payments = __importStar(require("../controllers/payments.controller"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Health
router.get('/health', (req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));
// Auth
router.post('/auth/send-otp', auth.sendOtp);
router.post('/auth/verify-otp', auth.verifyOtp);
router.post('/auth/refresh', auth.refresh);
router.post('/auth/logout', auth.logout);
// Users (Protected)
router.get('/users/:id', auth_1.authenticate, users.getProfile);
router.put('/users/me', auth_1.authenticate, users.updateProfile);
router.get('/users/me/safety-contacts', auth_1.authenticate, users.getSafetyContacts);
router.post('/users/me/safety-contacts', auth_1.authenticate, users.addSafetyContact);
router.get('/users/me/roster', auth_1.authenticate, auth_1.requireB2B, users.getLaborRoster);
router.post('/users/me/roster', auth_1.authenticate, auth_1.requireB2B, users.createLaborRoster);
// Pins
router.post('/pins', auth_1.authenticate, pins.createPin);
router.get('/pins/nearby', pins.getNearbyPins);
router.get('/pins/mine', auth_1.authenticate, pins.getMyPins);
router.get('/pins/:id', pins.getPinById);
router.patch('/pins/:id/close', auth_1.authenticate, pins.closePin);
// Chats (Protected)
router.post('/chats', auth_1.authenticate, chat.initiateChat);
router.get('/chats', auth_1.authenticate, chat.getMyChats);
router.get('/chats/:chatId/messages', auth_1.authenticate, chat.getChatMessages);
// Ratings (Protected)
router.post('/ratings', auth_1.authenticate, ratings.createRating);
router.get('/ratings/user/:userId', ratings.getUserRatings);
// Payments (Protected)
router.post('/payments/bump', auth_1.authenticate, payments.createBumpOrder);
router.post('/payments/bump/verify', auth_1.authenticate, payments.verifyBumpPayment);
router.post('/payments/subscription', auth_1.authenticate, payments.createSubscription);
router.get('/payments/subscription/status', auth_1.authenticate, payments.getSubscriptionStatus);
exports.default = router;
