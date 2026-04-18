import cron from 'node-cron';
import prisma from '../config/database';

export const initCrons = () => {
  cron.schedule('0 * * * *', async () => {
    console.log('Running pin expiration check...');
    try {
      const result = await prisma.pin.updateMany({
        where: {
          expiresAt: { lt: new Date() },
          status: 'ACTIVE',
        },
        data: {
          status: 'EXPIRED',
        },
      });
      console.log('Expired ' + result.count + ' pins.');
    } catch (error) {
      console.error('Error in pin expiration cron:', error);
    }
  });
};
