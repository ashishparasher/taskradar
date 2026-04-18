import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import admin from '../config/firebase';

const verifySchema = z.object({
  idToken: z.string(),
  name: z.string().optional(),
  languagePref: z.string().optional(),
  dpdpConsent: z.boolean(),
});

export const requestOtp = async (req: Request, res: Response) => {
  res.json({ message: 'OTP requested. Please check your phone.' });
};

export const verifyOtpAndRegister = async (req: Request, res: Response) => {
  try {
    const { idToken, name, languagePref, dpdpConsent } = verifySchema.parse(req.body);

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const phone = decodedToken.phone_number;

    if (!phone) {
      return res.status(400).json({ error: 'Phone number not found in token' });
    }

    let user = await prisma.user.findUnique({ where: { phone } });

    if (!user) {
      if (!dpdpConsent) {
        return res.status(400).json({ error: 'DPDP consent is required for new users' });
      }
      user = await prisma.user.create({
        data: {
          phone,
          name,
          languagePref: languagePref || 'en',
          dpdpConsent,
        },
      });
    }

    res.json({ user, message: 'Authentication successful' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
