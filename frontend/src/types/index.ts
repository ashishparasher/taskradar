export enum UserMode {
  C2C = 'C2C',
  B2B = 'B2B',
}

export enum PinType {
  I_NEED = 'I_NEED',
  I_HAVE = 'I_HAVE',
}

export enum PinCategory {
  MANPOWER = 'MANPOWER',
  SKILLED_LABOR = 'SKILLED_LABOR',
  TOOLS = 'TOOLS',
  TRANSPORT = 'TRANSPORT',
  DOMESTIC = 'DOMESTIC',
  EVENT = 'EVENT',
  CONSTRUCTION = 'CONSTRUCTION',
  OTHER = 'OTHER',
}

export enum PinStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  CLOSED = 'CLOSED',
  BUMPED = 'BUMPED',
}

export enum MessageType {
  TEXT = 'TEXT',
  PHOTO = 'PHOTO',
  LOCATION = 'LOCATION',
  QUICK_OFFER = 'QUICK_OFFER',
}

export interface User {
  id: string;
  phone: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  isVerified: boolean;
  aadhaarVerified: boolean;
  reputationScore: number;
  totalRatings: number;
  preferredMode: UserMode;
  isActive: boolean;
  createdAt: string;
}

export interface Pin {
  id: string;
  userId: string;
  type: PinType;
  mode: UserMode;
  category: PinCategory;
  title: string;
  description: string;
  photoUrl: string | null;
  latitude: number;
  longitude: number;
  radiusKm: number;
  isUrgent: boolean;
  status: PinStatus;
  expiresAt: string;
  bumpedAt: string | null;
  viewCount: number;
  createdAt: string;
  distance_km?: number;
  userName?: string;
  userAvatar?: string;
  userReputation?: number;
  aadhaarVerified?: boolean;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  type: MessageType;
  content: string | null;
  photoUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  offerAmount: number | null;
  readAt: string | null;
  createdAt: string;
  sender?: { name: string };
}

export interface Chat {
  id: string;
  pinId: string;
  pin: { title: string; category: PinCategory; type: PinType };
  participants: Array<{ userId: string; user: { name: string; avatarUrl: string | null } }>;
  messages: Message[];
  updatedAt: string;
}
