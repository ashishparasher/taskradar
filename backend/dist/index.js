"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const app_1 = __importDefault(require("./app"));
const sockets_1 = require("./sockets");
const cron_1 = require("./utils/cron");
const redis_1 = require("./config/redis");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const port = process.env.PORT || 5000;
const server = http_1.default.createServer(app_1.default);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: '*',
    },
});
(0, sockets_1.initSockets)(io);
(0, cron_1.initCrons)();
const startServer = async () => {
    try {
        await (0, redis_1.connectRedis)();
        console.log('Redis connected successfully.');
        server.listen(port, () => {
            console.log('TaskRadar Backend listening on port ' + port);
        });
    }
    catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=index.js.map