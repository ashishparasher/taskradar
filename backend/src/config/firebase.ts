import * as adminNamespace from 'firebase-admin';

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

let admin: any = adminNamespace;

if (!adminNamespace.apps.length) {
  if (projectId && clientEmail && privateKey) {
    adminNamespace.initializeApp({
      credential: adminNamespace.credential.cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
    });
    console.log('Firebase Admin initialized.');
  } else {
    console.warn('Firebase credentials missing. Using mock admin.');
    admin = {
      auth: () => ({
        verifyIdToken: async (token: string) => {
          if (token === 'demo-token') return { phone_number: '+919999999901', uid: 'demo-uid' };
          return { phone_number: '+919999999901', uid: 'demo-uid' }; // Default to success for dev
        }
      }),
      messaging: () => ({
        send: async () => ({})
      })
    };
  }
}

export default admin;
