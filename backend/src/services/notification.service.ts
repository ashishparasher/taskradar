import admin from 'firebase-admin';
import { env } from '../config/env';

let firebaseApp: admin.app.App | null = null;

if (env.FIREBASE_PROJECT_ID && env.FIREBASE_PRIVATE_KEY && env.FIREBASE_CLIENT_EMAIL) {
  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
      }),
    });
    console.log('Firebase Admin initialized');
  } catch (error) {
    console.error('Firebase init error:', error);
  }
}

export const notificationService = {
  async sendPush(token: string, title: string, body: string, data?: any) {
    if (!firebaseApp) return;
    try {
      await admin.messaging().send({
        token,
        notification: { title, body },
        data: data || {},
      });
    } catch (error) {
      console.error('Push notification error:', error);
    }
  },

  async sendToMultiple(tokens: string[], title: string, body: string, data?: any) {
    if (!firebaseApp || tokens.length === 0) return;
    try {
      await admin.messaging().sendEach(
        tokens.map((token) => ({
          token,
          notification: { title, body },
          data: data || {},
        })),
      );
    } catch (error) {
      console.error('Batch push notification error:', error);
    }
  },
};
