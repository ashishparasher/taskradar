import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    phone: string;
    isVerified: boolean;
  };
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface NearbyQuery extends PaginationQuery {
  lat: string;
  lng: string;
  radius?: string;
  mode?: 'C2C' | 'B2B';
  category?: string;
  type?: 'I_NEED' | 'I_HAVE';
  urgent?: string;
}

export type SafeUser = {
  id: string;
  phone: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  isVerified: boolean;
  aadhaarVerified: boolean;
  reputationScore: number;
  totalRatings: number;
  preferredMode: 'C2C' | 'B2B';
  isActive: boolean;
  createdAt: Date;
};
