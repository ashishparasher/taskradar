"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyOtpAndRegister = exports.requestOtp = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = __importDefault(require("../config/database"));
const firebase_1 = __importDefault(require("../config/firebase"));
const verifySchema = zod_1.z.object({
    idToken: zod_1.z.string(),
    name: zod_1.z.string().optional(),
    languagePref: zod_1.z.string().optional(),
    dpdpConsent: zod_1.z.boolean(),
});
const requestOtp = async (req, res) => {
    res.json({ message: 'OTP requested. Please check your phone.' });
};
exports.requestOtp = requestOtp;
const verifyOtpAndRegister = async (req, res) => {
    try {
        const { idToken, name, languagePref, dpdpConsent } = verifySchema.parse(req.body);
        const decodedToken = await firebase_1.default.auth().verifyIdToken(idToken);
        const phone = decodedToken.phone_number;
        if (!phone) {
            return res.status(400).json({ error: 'Phone number not found in token' });
        }
        let user = await database_1.default.user.findUnique({ where: { phone } });
        if (!user) {
            if (!dpdpConsent) {
                return res.status(400).json({ error: 'DPDP consent is required for new users' });
            }
            user = await database_1.default.user.create({
                data: {
                    phone,
                    name,
                    languagePref: languagePref || 'en',
                    dpdpConsent,
                },
            });
        }
        res.json({ user, message: 'Authentication successful' });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.verifyOtpAndRegister = verifyOtpAndRegister;
//# sourceMappingURL=authController.js.map