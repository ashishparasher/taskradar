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
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController = __importStar(require("../controllers/authController"));
const pinController = __importStar(require("../controllers/pinController"));
const userController = __importStar(require("../controllers/userController"));
const auth_1 = require("../middleware/auth");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const router = (0, express_1.Router)();
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 OTP requests per window
});
router.post('/auth/otp', authLimiter, authController.requestOtp);
router.post('/auth/verify', authController.verifyOtpAndRegister);
router.post('/pins/create', auth_1.verifyToken, pinController.createPin);
router.get('/pins/nearby', pinController.getNearbyPins);
router.get('/user/profile', auth_1.verifyToken, userController.getProfile);
router.delete('/user/delete', auth_1.verifyToken, userController.deleteAccount);
const dealsController = __importStar(require("../controllers/dealsController"));
router.post('/deals/create', auth_1.verifyToken, dealsController.createDeal);
router.post('/deals/:dealId/handshake', auth_1.verifyToken, dealsController.handshakeDeal);
router.get('/deals/:dealId/messages', auth_1.verifyToken, dealsController.getDealMessages);
const ratingsController = __importStar(require("../controllers/ratingsController"));
router.post('/ratings/create', auth_1.verifyToken, ratingsController.createRating);
router.get('/ratings/user/:userId', auth_1.verifyToken, ratingsController.getRatingsForUser);
router.post('/user/verify', auth_1.verifyToken, ratingsController.verifyIdentityStub);
const paymentController = __importStar(require("../controllers/paymentController"));
router.post('/payments/create-order', auth_1.verifyToken, paymentController.createOrder);
router.post('/payments/webhook', paymentController.verifyWebhook);
exports.default = router;
//# sourceMappingURL=index.js.map