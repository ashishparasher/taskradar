import { io, Socket } from 'socket.io-client';
import * as SecureStore from 'expo-secure-store';

const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'http://localhost:3001';

let socket: Socket | null = null;

export const getSocket = async () => {
  if (socket) return socket;

  const token = await SecureStore.getItemAsync('access_token');
  if (!token) return null;

  socket = io(WS_URL, {
    auth: { token },
    transports: ['websocket'],
  });

  socket.on('connect', () => console.log('Connected to WebSocket'));
  socket.on('disconnect', () => console.log('Disconnected from WebSocket'));

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
