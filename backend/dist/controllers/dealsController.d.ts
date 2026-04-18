import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const createDeal: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const handshakeDeal: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getDealMessages: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=dealsController.d.ts.map