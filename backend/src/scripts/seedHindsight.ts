import 'dotenv/config';
import { seedUserMemory } from '../services/memoryDemoService';

async function main() {
  const userId = process.argv[2] || 'user-123';
  console.log(`Seeding Hindsight Cloud memory bank for ${userId}...`);
  const result = await seedUserMemory(userId);
  console.log(`Done! Seeded ${result.seededCount} episodic memories into bank "${result.bankId}".`);
}

main().catch((err) => {
  console.error('Hindsight seed failed:', err);
  process.exit(1);
});
