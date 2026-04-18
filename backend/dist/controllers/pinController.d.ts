import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
export declare const createPin: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getNearbyPins: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=pinController.d.ts.map