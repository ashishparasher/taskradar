"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSockets = void 0;
const socket_io_1 = require("socket.io");
const database_1 = __importDefault(require("../config/database"));
const firebase_1 = __importDefault(require("../config/firebase"));
const initSockets = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);
        socket.on('join_deal', async ({ dealId, userId }) => {
            socket.join(dealId);
            console.log('User ' + userId + ' joined deal room ' + dealId);
        });
        socket.on('send_message', async (data) => {
            const { dealId, senderId, content, imageUrl, lat, lng, isOffer, offerAmt } = data;
            try {
                const message = await database_1.default.message.create({
                    data: {
                        dealId,
                        senderId,
                        content,
                        imageUrl,
                        lat,
                        lng,
                        isOffer: isOffer || false,
                        offerAmt,
                    },
                });
                io.to(dealId).emit('receive_message', message);
                const deal = await database_1.default.deal.findUnique({
                    where: { id: dealId },
                    include: { buyer: true, seller: true, pin: true }
                });
                if (deal) {
                    const recipient = deal.buyerId === senderId ? deal.seller : deal.buyer;
                    console.log('Sending FCM notification to user ' + recipient.id);
                }
            }
            catch (error) {
                console.error('Error saving message:', error);
            }
        });
        socket.on('share_location', (data) => {
            const { dealId, userId, lat, lng } = data;
            io.to(dealId).emit('location_update', { userId, lat, lng });
        });
        socket.on('trigger_sos', async (data) => {
            const { userId, lat, lng, dealId } = data;
            console.log('SOS Triggered by ' + userId + ' at ' + lat + ', ' + lng);
            io.to(dealId).emit('sos_alert', { userId, lat, lng });
        });
        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};
exports.initSockets = initSockets;
//# sourceMappingURL=index.js.map