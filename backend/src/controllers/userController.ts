import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { phone: req.user.phone_number },
      include: { pins: true },
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({ where: { phone: req.user.phone_number } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    await prisma.user.delete({
      where: { id: user.id },
    });

    res.json({ message: 'Account and associated data deleted successfully (DPDP Compliance)' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
