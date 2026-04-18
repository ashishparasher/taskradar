"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyWebhook = exports.createOrder = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = __importDefault(require("../config/database"));
const auth_1 = require("../middleware/auth");
const razorpay_1 = __importDefault(require("razorpay"));
const crypto_1 = __importDefault(require("crypto"));
const razorpay = new razorpay_1.default({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_stub',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'secret_stub',
});
const createOrder = async (req, res) => {
    try {
        const { type, amount } = zod_1.z.object({
            type: zod_1.z.enum(['BUMP_UP', 'SUBSCRIPTION_TOOL', 'SUBSCRIPTION_CONTRACTOR']),
            amount: zod_1.z.number(),
        }).parse(req.body);
        const user = await database_1.default.user.findUnique({ where: { phone: req.user.phone_number } });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        const options = {
            amount: amount * 100, // in paise
            currency: 'INR',
            receipt: 'receipt_' + Date.now(),
        };
        const order = await razorpay.orders.create(options);
        await database_1.default.payment.create({
            data: {
                userId: user.id,
                razorpayId: order.id,
                amount,
                type,
                status: 'PENDING',
            },
        });
        res.json(order);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.createOrder = createOrder;
const verifyWebhook = async (req, res) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret_stub';
    const signature = req.headers['x-razorpay-signature'];
    if (!req.rawBody) {
        return res.status(400).send('Raw body is missing');
    }
    const expectedSignature = crypto_1.default
        .createHmac('sha256', secret)
        .update(req.rawBody)
        .digest('hex');
    if (signature === expectedSignature) {
        const { payload } = req.body;
        const orderId = payload.payment.entity.order_id;
        const payment = await database_1.default.payment.findUnique({ where: { razorpayId: orderId } });
        if (payment) {
            await database_1.default.payment.update({
                where: { id: payment.id },
                data: { status: 'SUCCESS' },
            });
            // Grant benefits
            const user = await database_1.default.user.findUnique({ where: { id: payment.userId } });
            if (user) {
                if (payment.type === 'BUMP_UP') {
                    await database_1.default.user.update({
                        where: { id: user.id },
                        data: { bumpCredits: { increment: 1 } },
                    });
                }
                else if (payment.type === 'SUBSCRIPTION_TOOL') {
                    await database_1.default.user.update({
                        where: { id: user.id },
                        data: {
                            subscriptionTier: 'TOOL_OWNER',
                            subscriptionEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                        },
                    });
                }
                else if (payment.type === 'SUBSCRIPTION_CONTRACTOR') {
                    await database_1.default.user.update({
                        where: { id: user.id },
                        data: {
                            subscriptionTier: 'CONTRACTOR_HUB',
                            subscriptionEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                        },
                    });
                }
            }
        }
        res.json({ status: 'ok' });
    }
    else {
        res.status(400).send('Invalid signature');
    }
};
exports.verifyWebhook = verifyWebhook;
//# sourceMappingURL=paymentController.js.map