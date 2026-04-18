import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.EXPO_PUBLIC_BACKEND_URL?.replace('/api', '') || 'http://localhost:5000';

class ChatService {
  socket: Socket | null = null;

  connect(dealId: string, userId: string) {
    this.socket = io(SOCKET_URL);
    this.socket.emit('join_deal', { dealId, userId });
  }

  disconnect() {
    this.socket?.disconnect();
  }

  sendMessage(data: {
    dealId: string;
    senderId: string;
    content?: string;
    imageUrl?: string;
    lat?: number;
    lng?: number;
    isOffer?: boolean;
    offerAmt?: number;
  }) {
    this.socket?.emit('send_message', data);
  }

  onReceiveMessage(callback: (message: any) => void) {
    this.socket?.on('receive_message', callback);
  }

  onLocationUpdate(callback: (data: any) => void) {
    this.socket?.on('location_update', callback);
  }

  triggerSOS(data: { userId: string; lat: number; lng: number; dealId: string }) {
    this.socket?.emit('trigger_sos', data);
  }
}

export default new ChatService();
