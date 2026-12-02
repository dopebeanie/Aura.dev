const httpsUrl = (value: string | undefined): string | undefined => {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
};

export const siteConfig = {
  repositoryUrl: httpsUrl(import.meta.env.VITE_REPOSITORY_URL),
  accountUrl: httpsUrl(import.meta.env.VITE_ACCOUNT_URL),
  supportUrl: httpsUrl(import.meta.env.VITE_SUPPORT_URL),
  siteUrl: httpsUrl(import.meta.env.VITE_SITE_URL)?.replace(/\/+$/, ''),
  verifiedOn: '2026-12-01',
};

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
