import 'dotenv/config';
import { db, isFirestoreReady } from '../config/firebase';
import { createDefaultProfile } from '../services/profileService';

const seedData = async () => {
  const userId = process.argv[2] || 'user-123';
  if (!isFirestoreReady() || !db) {
    console.error('Firestore is not configured. Check backend/secrets/firebase-adminsdk.json.');
    process.exit(1);
  }
  console.log(`Seeding unified Firestore profile for ${userId}...`);
  const initialProfile = createDefaultProfile(userId);
  await db.collection('users').doc(userId).set(initialProfile);
  console.log('Firestore seeded successfully with unified schema.');
};

seedData().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
