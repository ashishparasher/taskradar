"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireB2B = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const prisma_1 = require("../config/prisma");
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: decoded.id },
            select: { id: true, phone: true, isVerified: true, isActive: true, isBanned: true },
        });
        if (!user || !user.isActive || user.isBanned) {
            return res.status(401).json({ error: 'User inactive or banned' });
        }
        req.user = { id: user.id, phone: user.phone, isVerified: user.isVerified };
        next();
    }
    catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }
};
exports.authenticate = authenticate;
const requireB2B = async (req, res, next) => {
    if (!req.user)
        return res.status(401).json({ error: 'Unauthorized' });
    const subscription = await prisma_1.prisma.subscription.findFirst({
        where: {
            userId: req.user.id,
            status: 'ACTIVE',
            expiresAt: { gt: new Date() },
        },
    });
    if (!subscription) {
        return res.status(403).json({
            error: 'B2B/Contractor subscription required',
            code: 'B2B_REQUIRED'
        });
    }
    next();
};
exports.requireB2B = requireB2B;
