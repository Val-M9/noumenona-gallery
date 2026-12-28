import { prisma } from '~/lib/prisma.js';
import type { ArtistModel } from '~/generated/prisma/models/Artist.js';

// The artist row is guaranteed by test/globalSetup.ts, which runs before all test files.
export async function ensureTestArtist(): Promise<ArtistModel> {
  return prisma.artist.findFirstOrThrow();
}
