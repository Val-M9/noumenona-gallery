import type { FastifyInstance } from 'fastify';
import artworksPublicRoutes from './artworks.js';
import seriesPublicRoutes from './series.js';

export default async function publicRoutes(fastify: FastifyInstance) {
  await fastify.register(artworksPublicRoutes);
  await fastify.register(seriesPublicRoutes);
}
