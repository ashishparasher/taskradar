"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initCrons = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const database_1 = __importDefault(require("../config/database"));
const initCrons = () => {
    node_cron_1.default.schedule('0 * * * *', async () => {
        console.log('Running pin expiration check...');
        try {
            const result = await database_1.default.pin.updateMany({
                where: {
                    expiresAt: { lt: new Date() },
                    status: 'ACTIVE',
                },
                data: {
                    status: 'EXPIRED',
                },
            });
            console.log('Expired ' + result.count + ' pins.');
        }
        catch (error) {
            console.error('Error in pin expiration cron:', error);
        }
    });
};
exports.initCrons = initCrons;
//# sourceMappingURL=cron.js.map