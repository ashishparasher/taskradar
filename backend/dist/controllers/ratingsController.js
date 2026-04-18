"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyIdentityStub = exports.getRatingsForUser = exports.createRating = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = __importDefault(require("../config/database"));
const auth_1 = require("../middleware/auth");
const createRatingSchema = zod_1.z.object({
    dealId: zod_1.z.string(),
    toId: zod_1.z.string(),
    score: zod_1.z.number().min(1).max(5),
    comment: zod_1.z.string().optional(),
});
const createRating = async (req, res) => {
    try {
        const { dealId, toId, score, comment } = createRatingSchema.parse(req.body);
        const fromUser = await database_1.default.user.findUnique({ where: { phone: req.user.phone_number } });
        if (!fromUser)
            return res.status(404).json({ error: 'User not found' });
        const deal = await database_1.default.deal.findUnique({
            where: { id: dealId },
            include: { ratings: true }
        });
        if (!deal)
            return res.status(404).json({ error: 'Deal not found' });
        if (deal.status !== 'COMPLETED') {
            return res.status(400).json({ error: 'Deal must be completed before rating' });
        }
        if (deal.buyerId !== fromUser.id && deal.sellerId !== fromUser.id) {
            return res.status(403).json({ error: 'Unauthorized to rate this deal' });
        }
        // Check if user has already rated this deal
        const existingRating = deal.ratings.find(r => r.fromId === fromUser.id);
        if (existingRating) {
            return res.status(400).json({ error: 'You have already rated this deal' });
        }
        const rating = await database_1.default.rating.create({
            data: {
                fromId: fromUser.id,
                toId,
                dealId,
                score,
                comment,
            },
        });
        const allRatings = await database_1.default.rating.findMany({ where: { toId } });
        const avgRating = allRatings.reduce((acc, curr) => acc + curr.score, 0) / allRatings.length;
        const completedDealsCount = await database_1.default.deal.count({
            where: {
                OR: [{ buyerId: toId }, { sellerId: toId }],
                status: 'COMPLETED',
            },
        });
        const newReputation = (avgRating * 10) + (completedDealsCount * 5);
        await database_1.default.user.update({
            where: { id: toId },
            data: { reputationScore: newReputation },
        });
        res.status(201).json(rating);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.createRating = createRating;
const getRatingsForUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const ratings = await database_1.default.rating.findMany({
            where: { toId: userId },
            include: {
                from: {
                    select: { name: true, phone: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(ratings);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.getRatingsForUser = getRatingsForUser;
const verifyIdentityStub = async (req, res) => {
    try {
        const user = await database_1.default.user.findUnique({ where: { phone: req.user.phone_number } });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        const updatedUser = await database_1.default.user.update({
            where: { id: user.id },
            data: {
                badges: { push: 'VERIFIED' },
            },
        });
        res.json({ message: 'Identity verified successfully!', user: updatedUser });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.verifyIdentityStub = verifyIdentityStub;
//# sourceMappingURL=ratingsController.js.map