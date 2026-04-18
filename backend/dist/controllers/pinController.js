"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNearbyPins = exports.createPin = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = __importDefault(require("../config/database"));
const auth_1 = require("../middleware/auth");
const createPinSchema = zod_1.z.object({
    type: zod_1.z.enum(['NEED', 'HAVE']),
    category: zod_1.z.string(),
    isB2B: zod_1.z.boolean().optional().default(false),
    lat: zod_1.z.number(),
    lng: zod_1.z.number(),
    radiusKm: zod_1.z.number().optional().default(1),
    priceRange: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    expiresInHours: zod_1.z.number().optional().default(24),
});
const createPin = async (req, res) => {
    try {
        const { type, category, isB2B, lat, lng, radiusKm, priceRange, description, expiresInHours } = createPinSchema.parse(req.body);
        const user = await database_1.default.user.findUnique({ where: { phone: req.user.phone_number } });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        if (isB2B && user.subscriptionTier !== 'CONTRACTOR_HUB') {
            return res.status(403).json({ error: 'Contractor Hub subscription required for B2B pins' });
        }
        if (category === 'tools' && user.subscriptionTier === 'FREE' && user.freeLeadsUsed >= 3) {
            return res.status(403).json({ error: 'Free limit reached. Upgrade to Tool Owner Pro.' });
        }
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + expiresInHours);
        const pin = await database_1.default.$queryRaw `
      INSERT INTO "Pin" ("id", "type", "category", "isB2B", "location", "radiusKm", "priceRange", "description", "status", "expiresAt", "userId", "updatedAt")
      VALUES (
        gen_random_uuid(), 
        ${type}::"PinType", 
        ${category}, 
        ${isB2B},
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, 
        ${radiusKm}, 
        ${priceRange}, 
        ${description}, 
        'ACTIVE'::"PinStatus", 
        ${expiresAt}, 
        ${user.id}, 
        NOW()
      )
      RETURNING *;
    `;
        if (category === 'tools' && user.subscriptionTier === 'FREE') {
            await database_1.default.user.update({ where: { id: user.id }, data: { freeLeadsUsed: { increment: 1 } } });
        }
        res.status(201).json({ pin, message: 'Pin dropped successfully' });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.createPin = createPin;
const getNearbyPins = async (req, res) => {
    try {
        const lat = parseFloat(req.query.lat);
        const lng = parseFloat(req.query.lng);
        const radiusMeters = parseFloat(req.query.radius) || 5000;
        const userId = req.query.userId;
        const user = userId ? await database_1.default.user.findUnique({ where: { id: userId } }) : null;
        const showB2B = user?.subscriptionTier === 'CONTRACTOR_HUB';
        if (isNaN(lat) || isNaN(lng))
            return res.status(400).json({ error: 'Invalid coordinates' });
        const pins = await database_1.default.$queryRaw `
      SELECT id, type, category, "isB2B", ST_AsText(location) as location_text, "radiusKm", "priceRange", description, status, "expiresAt", "userId", "createdAt"
      FROM "Pin"
      WHERE ST_DWithin(location, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, ${radiusMeters})
      AND status = 'ACTIVE'
      AND "expiresAt" > NOW()
      ${showB2B ? database_1.default.$queryRaw `` : database_1.default.$queryRaw `AND "isB2B" = FALSE`};
    `;
        res.json(pins);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.getNearbyPins = getNearbyPins;
//# sourceMappingURL=pinController.js.map