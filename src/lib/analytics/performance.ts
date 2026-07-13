import { track } from './track';

export function installPerfObservers(): void {
  if (!('PerformanceObserver' in window)) return;
  try {
    const navObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntriesByType('navigation')) {
        const nav = entry as PerformanceNavigationTiming;
        const loadTime = Math.round(nav.loadEventEnd - nav.startTime);
        if (loadTime > 0) {
          track('page_load_time', {
            path: window.location.pathname,
            load_time_ms: loadTime,
          });
        }
      }
    });
    navObserver.observe({ type: 'navigation', buffered: true });
  } catch {
    // Observer not supported — skip silently
  }
}
