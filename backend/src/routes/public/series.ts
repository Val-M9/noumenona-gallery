import type { FastifyInstance } from 'fastify';
import { PUBLIC_SERIES_ROUTES } from '@noumenona-gallery/shared';
import { prisma } from '~/lib/prisma.js';
import type { SlugParams } from '~/common/types.js';

export default function seriesPublicRoutes(fastify: FastifyInstance) {
  fastify.get(PUBLIC_SERIES_ROUTES.BASE, async () => {
    return prisma.series.findMany({
      where: { isPublished: true },
      include: {
        artworks: {
          where: { isPublished: true },
          include: { images: { orderBy: { sortOrder: 'asc' } } },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        },
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
  });

  fastify.get<SlugParams>(PUBLIC_SERIES_ROUTES.DETAIL, async (request, reply) => {
    const series = await prisma.series.findFirst({
      where: { slug: request.params.slug, isPublished: true },
      include: {
        artworks: {
          where: { isPublished: true },
          include: { images: { orderBy: { sortOrder: 'asc' } } },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        },
      },
    });
    if (!series) return reply.notFound();
    return series;
  });
}
