"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDealMessages = exports.handshakeDeal = exports.createDeal = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = __importDefault(require("../config/database"));
const auth_1 = require("../middleware/auth");
const createDealSchema = zod_1.z.object({
    pinId: zod_1.z.string(),
});
const createDeal = async (req, res) => {
    try {
        const { pinId } = createDealSchema.parse(req.body);
        const buyer = await database_1.default.user.findUnique({ where: { phone: req.user.phone_number } });
        if (!buyer)
            return res.status(404).json({ error: 'User not found' });
        const pin = await database_1.default.pin.findUnique({
            where: { id: pinId },
            include: { user: true },
        });
        if (!pin)
            return res.status(404).json({ error: 'Pin not found' });
        if (pin.userId === buyer.id)
            return res.status(400).json({ error: 'Cannot deal with your own pin' });
        const hasSimilarPins = await database_1.default.pin.findFirst({
            where: { userId: buyer.id, category: pin.category },
        });
        const existingDeal = await database_1.default.deal.findFirst({
            where: { pinId, buyerId: buyer.id },
        });
        if (existingDeal)
            return res.json(existingDeal);
        const deal = await database_1.default.deal.create({
            data: {
                pinId,
                buyerId: buyer.id,
                sellerId: pin.userId,
                status: 'PENDING',
            },
        });
        res.status(201).json(deal);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.createDeal = createDeal;
const handshakeDeal = async (req, res) => {
    try {
        const { dealId } = req.params;
        const { status } = req.body;
        const deal = await database_1.default.deal.update({
            where: { id: dealId },
            data: { status },
            include: { pin: true },
        });
        if (status === 'COMPLETED') {
            await database_1.default.pin.update({
                where: { id: deal.pinId },
                data: { status: 'CLOSED' },
            });
        }
        res.json(deal);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.handshakeDeal = handshakeDeal;
const getDealMessages = async (req, res) => {
    try {
        const { dealId } = req.params;
        const messages = await database_1.default.message.findMany({
            where: { dealId },
            orderBy: { createdAt: 'asc' },
        });
        res.json(messages);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.getDealMessages = getDealMessages;
//# sourceMappingURL=dealsController.js.map