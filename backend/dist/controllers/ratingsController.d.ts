import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const createRating: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getRatingsForUser: (req: AuthRequest, res: Response) => Promise<void>;
export declare const verifyIdentityStub: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=ratingsController.d.ts.map