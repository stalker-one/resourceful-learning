const DEFAULT_REMOTE_API_ORIGIN =
  'https://ais-pre-oe5ek3fvdp2jmoreocfwrz-252091851421.asia-southeast1.run.app';

export function isNativeMobileRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const { protocol, hostname, port } = window.location;
  if (protocol === 'capacitor:' || protocol === 'ionic:' || protocol === 'file:') {
    return true;
  }
  // Capacitor Android serves bundled assets from https://localhost without a dev port
  if (hostname === 'localhost' && !port) {
    return true;
  }
  return Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());
}

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const configuredBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');

  if (configuredBase) {
    return `${configuredBase}${normalizedPath}`;
  }

  if (isNativeMobileRuntime()) {
    return `${DEFAULT_REMOTE_API_ORIGIN}${normalizedPath}`;
  }

  return normalizedPath;
}
