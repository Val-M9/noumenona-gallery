import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import type { FastifyInstance } from 'fastify';
import { API_PREFIXES, PUBLIC_SERIES_ROUTES } from '@noumenona-gallery/shared';
import { buildApp } from '~/app.js';
import { prisma } from '~/lib/prisma.js';
import { ensureTestArtist } from '../../helpers/artist.js';

const SLUG_PREFIX = 'test-public-series-';

const BASE = `${API_PREFIXES.PUBLIC}${PUBLIC_SERIES_ROUTES.BASE}`;
const detailUrl = (slug: string) =>
  `${API_PREFIXES.PUBLIC}${PUBLIC_SERIES_ROUTES.DETAIL.replace(':slug', slug)}`;

type ArtworkBody = { id: string; slug: string; isPublished: boolean };
type SeriesBody = { id: string; slug: string; isPublished: boolean; artworks: ArtworkBody[] };

describe('public series routes', () => {
  let app: FastifyInstance;
  let artistId: string;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();

    const artist = await ensureTestArtist();
    artistId = artist.id;

    await prisma.series.create({
      data: {
        slug: `${SLUG_PREFIX}published`,
        title: 'Published Series',
        artistId,
        isPublished: true,
        artworks: {
          create: [
            {
              slug: `${SLUG_PREFIX}published-artwork`,
              title: 'Published Member Artwork',
              artistId,
              isPublished: true,
            },
            {
              slug: `${SLUG_PREFIX}draft-artwork`,
              title: 'Draft Member Artwork',
              artistId,
              isPublished: false,
            },
          ],
        },
      },
    });

    await prisma.series.create({
      data: {
        slug: `${SLUG_PREFIX}unpublished`,
        title: 'Unpublished Series',
        artistId,
        isPublished: false,
      },
    });
  });

  afterAll(async () => {
    await prisma.artwork.deleteMany({ where: { slug: { startsWith: SLUG_PREFIX } } });
    await prisma.series.deleteMany({ where: { slug: { startsWith: SLUG_PREFIX } } });
    await app.close();
    await prisma.$disconnect();
  });

  it('does not require authentication', async () => {
    const response = await supertest(app.server).get(BASE);
    expect(response.status).toBe(200);
  });

  it('lists only published series', async () => {
    const response = await supertest(app.server).get(BASE);

    expect(response.status).toBe(200);
    const series = response.body as SeriesBody[];
    expect(series.some((s) => s.slug === `${SLUG_PREFIX}published`)).toBe(true);
    expect(series.some((s) => s.slug === `${SLUG_PREFIX}unpublished`)).toBe(false);
  });

  it('excludes draft artworks from a published series in the list', async () => {
    const response = await supertest(app.server).get(BASE);

    const series = (response.body as SeriesBody[]).find(
      (s) => s.slug === `${SLUG_PREFIX}published`,
    );
    expect(series).toBeDefined();
    const memberSlugs = series?.artworks.map((a) => a.slug) ?? [];
    expect(memberSlugs).toContain(`${SLUG_PREFIX}published-artwork`);
    expect(memberSlugs).not.toContain(`${SLUG_PREFIX}draft-artwork`);
  });

  it('breaks a sortOrder tie by newest first', async () => {
    const older = await prisma.series.create({
      data: {
        slug: `${SLUG_PREFIX}order-older`,
        title: 'Order Older',
        artistId,
        isPublished: true,
        createdAt: new Date('2020-01-01T00:00:00.000Z'),
      },
    });
    const newer = await prisma.series.create({
      data: {
        slug: `${SLUG_PREFIX}order-newer`,
        title: 'Order Newer',
        artistId,
        isPublished: true,
        createdAt: new Date('2020-06-01T00:00:00.000Z'),
      },
    });

    const response = await supertest(app.server).get(BASE);
    const orderedSlugs = (response.body as SeriesBody[])
      .map((s) => s.slug)
      .filter((slug) => slug === older.slug || slug === newer.slug);

    expect(orderedSlugs).toEqual([newer.slug, older.slug]);
  });

  it('gets a published series by slug, with only its published artworks', async () => {
    const response = await supertest(app.server).get(detailUrl(`${SLUG_PREFIX}published`));

    expect(response.status).toBe(200);
    const body = response.body as SeriesBody;
    expect(body.slug).toBe(`${SLUG_PREFIX}published`);
    const memberSlugs = body.artworks.map((a) => a.slug);
    expect(memberSlugs).toContain(`${SLUG_PREFIX}published-artwork`);
    expect(memberSlugs).not.toContain(`${SLUG_PREFIX}draft-artwork`);
  });

  it('returns 404 for an unpublished series by slug', async () => {
    const response = await supertest(app.server).get(detailUrl(`${SLUG_PREFIX}unpublished`));
    expect(response.status).toBe(404);
  });

  it('returns 404 for an unknown slug', async () => {
    const response = await supertest(app.server).get(detailUrl('does-not-exist'));
    expect(response.status).toBe(404);
  });
});
