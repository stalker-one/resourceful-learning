export const RL_LIVE_ORIGIN = 'https://learning.resourcefullearning.co.uk';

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
  return Boolean(
    (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.(),
  );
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

/**
 * Resolves live Resourceful Learning database endpoints:
 * - On native Android/iOS APKs (CapacitorHttp enabled), connects directly to learning.resourcefullearning.co.uk.
 * - On web/PWA/dev, uses the local same-origin /api/rl-proxy/* Express bridge.
 */
export function rlLiveUrl(livePath: string, webProxyPath?: string): string {
  const normLive = livePath.startsWith('/') ? livePath : `/${livePath}`;
  if (isNativeMobileRuntime()) {
    return `${RL_LIVE_ORIGIN}${normLive}`;
  }
  if (webProxyPath) {
    return apiUrl(webProxyPath);
  }
  return apiUrl(`/api/rl-proxy/asset?path=${encodeURIComponent(normLive)}`);
}

export function rlAssetUrl(rawAssetPath?: string): string {
  if (!rawAssetPath) return '';
  if (rawAssetPath.startsWith('http://') || rawAssetPath.startsWith('https://')) {
    return rawAssetPath;
  }
  if (rawAssetPath.startsWith('/api/rl-proxy/asset')) {
    if (isNativeMobileRuntime()) {
      const match = rawAssetPath.match(/[?&]path=([^&]+)/);
      if (match?.[1]) {
        return `${RL_LIVE_ORIGIN}${decodeURIComponent(match[1])}`;
      }
    }
    return rawAssetPath;
  }
  if (rawAssetPath.startsWith('/api/')) {
    if (isNativeMobileRuntime()) {
      return `${RL_LIVE_ORIGIN}${rawAssetPath}`;
    }
    return `/api/rl-proxy/asset?path=${encodeURIComponent(rawAssetPath)}`;
  }
  return rawAssetPath;
}
