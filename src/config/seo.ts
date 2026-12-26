/** Search and sharing settings. */

/** Package prices stay out of structured data until the owner agrees to publish them there. */
export const listPackagePricesInJsonLd = false;

/** Crawlers named in robots.txt once PUBLIC_SITE_ENV is production. */
export const allowedCrawlers = ['Googlebot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot'];

/** Allowed everywhere: they fetch a shared link to draw its card, and do not index it. */
export const linkPreviewBots = [
  'facebookexternalhit',
  'Facebot',
  'meta-externalagent',
  'Twitterbot',
  'Slackbot',
  'LinkedInBot',
  'WhatsApp',
  'TelegramBot',
  'Discordbot',
];

export const ogLocales = { en: 'en_US', es: 'es_US' };
