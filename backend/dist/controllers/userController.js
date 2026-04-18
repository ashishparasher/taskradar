"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAccount = exports.getProfile = void 0;
const express_1 = require("express");
const database_1 = __importDefault(require("../config/database"));
const auth_1 = require("../middleware/auth");
const getProfile = async (req, res) => {
    try {
        const user = await database_1.default.user.findUnique({
            where: { phone: req.user.phone_number },
            include: { pins: true },
        });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.getProfile = getProfile;
const deleteAccount = async (req, res) => {
    try {
        const user = await database_1.default.user.findUnique({ where: { phone: req.user.phone_number } });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        await database_1.default.user.delete({
            where: { id: user.id },
        });
        res.json({ message: 'Account and associated data deleted successfully (DPDP Compliance)' });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.deleteAccount = deleteAccount;
//# sourceMappingURL=userController.js.map