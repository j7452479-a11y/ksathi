import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

const candidatePaths = [
  process.env.GOOGLE_APPLICATION_CREDENTIALS,
  path.resolve(__dirname, '../../secrets/firebase-adminsdk.json'),
].filter(Boolean) as string[];

let dbInstance: admin.firestore.Firestore | null = null;
let ready = false;

const resolvedPath = candidatePaths.find((candidate) => fs.existsSync(candidate));

if (resolvedPath) {
  try {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(resolvedPath),
      });
    }
    dbInstance = admin.firestore();
    ready = true;
    console.log('Firebase Admin initialized from', path.basename(resolvedPath));
  } catch (error) {
    console.error('Firebase Admin initialization failed:', error instanceof Error ? error.message : error);
  }
} else {
  console.warn(
    'Firebase Admin credentials not found (set GOOGLE_APPLICATION_CREDENTIALS or place key at backend/secrets/firebase-adminsdk.json). Falling back to in-memory profile storage.'
  );
}

export const db = dbInstance;
export const isFirestoreReady = () => ready && dbInstance !== null;
