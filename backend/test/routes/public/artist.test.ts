import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import type { FastifyInstance } from 'fastify';
import { API_PREFIXES, PUBLIC_ARTIST_ROUTES } from '@noumenona-gallery/shared';
import { buildApp } from '~/app.js';
import { prisma } from '~/lib/prisma.js';
import { ensureTestArtist } from '../../helpers/artist.js';

const URL = `${API_PREFIXES.PUBLIC}${PUBLIC_ARTIST_ROUTES.BASE}`;

// The admin artist test mutates the same artist row in parallel, so these tests
// assert on the response shape rather than on specific profile values.
describe('public artist route', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
    await ensureTestArtist();
  });

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  it('does not require authentication', async () => {
    const response = await supertest(app.server).get(URL);
    expect(response.status).toBe(200);
  });

  it('returns only public profile fields', async () => {
    const response = await supertest(app.server).get(URL);

    expect(response.status).toBe(200);
    const body = response.body as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(
      ['avatarUrl', 'bio', 'email', 'name', 'slug', 'socialLinks'].sort(),
    );
    expect(typeof body.name).toBe('string');
    expect(Array.isArray(body.socialLinks)).toBe(true);
  });

  it('exposes only platform and url for social links', async () => {
    const response = await supertest(app.server).get(URL);

    const links = (response.body as { socialLinks: Record<string, unknown>[] }).socialLinks;
    for (const link of links) {
      expect(Object.keys(link).sort()).toEqual(['platform', 'url']);
    }
  });
});
