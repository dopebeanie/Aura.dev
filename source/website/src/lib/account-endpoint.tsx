import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { asset, siteConfig } from '../config';

const Endpoint = createContext<string | undefined>(siteConfig.accountUrl);
export function AccountEndpoint({ children }: { children: ReactNode }) {
  const [url, setUrl] = useState(siteConfig.accountUrl);
  useEffect(() => {
    if (siteConfig.accountUrl) return;
    const controller = new AbortController();
    fetch(asset('account-config.json'), { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : undefined)
      .then(config => {
        if (typeof config?.accountUrl !== 'string') return;
        const value = new URL(config.accountUrl);
        if (value.protocol === 'https:' && !value.username && !value.password) setUrl(value.href);
      }).catch(() => {});
    return () => controller.abort();
  }, []);
  return <Endpoint.Provider value={url}>{children}</Endpoint.Provider>;
}
export const useAccountUrl = () => useContext(Endpoint);
