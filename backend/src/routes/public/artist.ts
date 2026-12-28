import type { FastifyInstance } from 'fastify';
import { PUBLIC_ARTIST_ROUTES } from '@noumenona-gallery/shared';
import { prisma } from '~/lib/prisma.js';

export default function artistPublicRoutes(fastify: FastifyInstance) {
  fastify.get(PUBLIC_ARTIST_ROUTES.BASE, async (_request, reply) => {
    const artist = await prisma.artist.findFirst({
      select: {
        slug: true,
        name: true,
        bio: true,
        avatarUrl: true,
        email: true,
        socialLinks: {
          select: { platform: true, url: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
    if (!artist) return reply.notFound();
    return artist;
  });
}
