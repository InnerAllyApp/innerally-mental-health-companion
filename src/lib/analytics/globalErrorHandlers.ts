import { logErrorToDb } from './errorBoundary';

export function installGlobalErrorHandlers(): void {
  window.addEventListener('error', (event) => {
    logErrorToDb('js_error', event.message, event.error?.stack);
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const message = reason instanceof Error ? reason.message : String(reason);
    const stack = reason instanceof Error ? reason.stack : undefined;
    logErrorToDb('unhandled_rejection', message, stack);
  });
}
