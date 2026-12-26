/** Anything but an explicit "production" is treated as a private preview. */
export const isProduction = (siteEnv: string | undefined) => siteEnv === 'production';

export const absoluteUrl = (path: string, site: URL | string) => new URL(path, site).href;
