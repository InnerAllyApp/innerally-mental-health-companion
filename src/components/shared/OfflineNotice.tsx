import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** CSS variable the corner controls read so the banner never covers Step away or Pause. */
const BANNER_HEIGHT_VAR = '--offline-banner-h';

/**
 * Global banner shown whenever the device is offline. Because core features (auth, AI,
 * session saves, and crisis detection) require the network, a "works offline" PWA must not
 * silently fail — it tells the user it's temporarily offline and surfaces crisis contacts as
 * static text (no network needed) so urgent help is always reachable.
 *
 * Mounted once in App.tsx so it appears on every route. Listens to the browser's online/offline
 * events (no polling) and renders nothing when online.
 */
export const OfflineNotice = () => {
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' && !navigator.onLine,
  );

  useEffect(() => {
    const goOnline = () => setOffline(false);
    const goOffline = () => setOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Publish the banner's live height (0px when hidden) so corner controls sit below it.
  // ResizeObserver keeps it right when the text wraps differently on rotation or resize.
  const bannerRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const el = bannerRef.current;
    if (!offline || !el) {
      root.style.setProperty(BANNER_HEIGHT_VAR, '0px');
      return;
    }
    const publish = () => root.style.setProperty(BANNER_HEIGHT_VAR, `${el.offsetHeight}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.setProperty(BANNER_HEIGHT_VAR, '0px');
    };
  }, [offline]);

  if (!offline) return null;

  return (
    <div
      ref={bannerRef}
      role="status"
      aria-live="polite"
      className="fixed top-0 inset-x-0 z-[100] bg-card/95 backdrop-blur border-b border-border/60 px-4 py-3 text-center shadow-sm"
    >
      <p className="text-sm font-medium text-foreground">
        You're offline for now. The app will reconnect on its own when your connection returns.
      </p>
      <p className="text-xs text-muted-foreground mt-1">
        Need urgent support now? Call or text{' '}
        <a href="tel:988" className="font-semibold text-foreground underline">
          988
        </a>{' '}
        (Suicide &amp; Crisis Lifeline), or call{' '}
        <a href="tel:911" className="font-semibold text-foreground underline">
          911
        </a>{' '}
        for emergencies.
      </p>
    </div>
  );
};
