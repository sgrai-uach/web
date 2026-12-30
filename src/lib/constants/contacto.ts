/**
 * Constantes institucionales de contacto y emergencia de la Municipalidad de Valdivia.
 */
export const EMERGENCY_PHONE =
  process.env.NEXT_PUBLIC_EMERGENCY_PHONE || '+56 63 228 8600';

export const MUNICIPAL_WEBSITE_URL =
  process.env.NEXT_PUBLIC_WEBSITE_URL || 'https://www.munivaldivia.cl';

export const MUNICIPAL_NEWS_URL =
  process.env.NEXT_PUBLIC_NEWS_URL || 'https://munivaldivia.cl/noticias/';

export const MUNICIPAL_SOCIAL_URLS = {
  facebook:
    process.env.NEXT_PUBLIC_FACEBOOK_URL ||
    'https://www.facebook.com/municipalidaddevaldivia/',
  x: process.env.NEXT_PUBLIC_X_URL || 'https://x.com/munivaldivia',
  youtube:
    process.env.NEXT_PUBLIC_YOUTUBE_URL ||
    'https://www.youtube.com/channel/UCetNW4KMclDExRj9CsIyqig',
  instagram:
    process.env.NEXT_PUBLIC_INSTAGRAM_URL ||
    'https://www.instagram.com/munivaldivia',
} as const;
