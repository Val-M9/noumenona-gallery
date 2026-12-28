export const API_PREFIXES = {
  AUTH: '/api/auth',
  ADMIN: '/api/admin',
  PUBLIC: '/api',
} as const;

export const AUTH_ROUTES = {
  LOGIN: '/login',
  REFRESH: '/refresh',
  LOGOUT: '/logout',
} as const;

export const SYSTEM_ROUTES = {
  HEALTH: '/health',
} as const;

export const ADMIN_ARTWORK_ROUTES = {
  BASE: '/artworks',
  DETAIL: '/artworks/:id',
} as const;

export const ADMIN_CLOUDINARY_ROUTES = {
  SIGNATURE: '/cloudinary/signature',
} as const;

export const ADMIN_ARTWORK_IMAGE_ROUTES = {
  BASE: '/artworks/:artworkId/images',
  DETAIL: '/artworks/:artworkId/images/:imageId',
} as const;

export const ADMIN_SERIES_ROUTES = {
  BASE: '/series',
  DETAIL: '/series/:id',
  ARTWORKS: '/series/:id/artworks',
} as const;

export const ADMIN_ARTIST_ROUTES = {
  BASE: '/artist',
} as const;

export const PUBLIC_ARTWORK_ROUTES = {
  BASE: '/artworks',
  DETAIL: '/artworks/:slug',
} as const;

export const PUBLIC_ARTIST_ROUTES = {
  BASE: '/artist',
} as const;

export const PUBLIC_SERIES_ROUTES = {
  BASE: '/series',
  DETAIL: '/series/:slug',
} as const;
