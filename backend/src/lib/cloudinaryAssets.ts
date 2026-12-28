import type { FastifyBaseLogger } from 'fastify';
import { cloudinary } from '~/lib/cloudinary.js';

// 'not found' means the asset is already gone, which is the outcome we want.
const SUCCESS_RESULTS = new Set(['ok', 'not found']);

/**
 * Best-effort removal of Cloudinary assets. Call it only AFTER the DB rows are deleted:
 * a leftover asset in Cloudinary is harmless, a DB row pointing at a destroyed asset is
 * a broken image on the site. Never throws; failures are logged with their publicId.
 */
export async function destroyCloudinaryAssets(
  publicIds: string[],
  log: FastifyBaseLogger,
): Promise<void> {
  const results = await Promise.allSettled(
    publicIds.map(
      (publicId) => cloudinary.uploader.destroy(publicId) as Promise<{ result: string }>,
    ),
  );

  results.forEach((outcome, index) => {
    if (outcome.status === 'fulfilled' && SUCCESS_RESULTS.has(outcome.value.result)) return;
    log.warn(
      {
        publicId: publicIds[index],
        cloudinaryResult: outcome.status === 'fulfilled' ? outcome.value.result : undefined,
        err: outcome.status === 'rejected' ? (outcome.reason as unknown) : undefined,
      },
      'Cloudinary asset was not destroyed',
    );
  });
}
