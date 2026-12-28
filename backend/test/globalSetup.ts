import { prisma } from '~/lib/prisma.js';

// Runs once, before any test file. Test files run in parallel, so creating the artist
// lazily inside each file's beforeAll races on a fresh DB (as in CI) and violates the
// unique slug. Doing it here, sequentially, removes the race entirely.
export async function setup() {
  const existing = await prisma.artist.findFirst();
  if (!existing) {
    await prisma.artist.create({ data: { slug: 'test-artist', name: 'Test Artist' } });
  }
  await prisma.$disconnect();
}
