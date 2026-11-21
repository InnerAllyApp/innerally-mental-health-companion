import { Component, ErrorInfo, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { coarsenUserAgent } from './privacy';

const APP_VERSION = (import.meta as Record<string, unknown> & { env?: Record<string, string> }).env?.VITE_APP_VERSION ?? '1.0.0';

async function hashStack(stack: string): Promise<string> {
  const normalized = stack
    .replace(/:\d+:\d+/g, '')
    .replace(/https?:\/\/[^/]+/g, '');
  const input = new TextEncoder().encode(normalized);
  const buf = await crypto.subtle.digest('SHA-256', input);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .substring(0, 16);
}

export async function logErrorToDb(errorType: string, message: string, stack?: string): Promise<void> {
  try {
    const stackHash = stack ? await hashStack(stack) : null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('errors' as any) as any).insert({
      error_type: errorType,
      message: message.substring(0, 500),
      stack_hash: stackHash,
      url_path: window.location.pathname,
      app_version: APP_VERSION,
      user_agent_family: coarsenUserAgent(),
      occurred_at: new Date().toISOString(),
    });
  } catch {
    // Analytics must never throw
  }
}

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AnalyticsErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logErrorToDb(
      'react_error_boundary',
      error.message,
      (error.stack ?? '') + (info.componentStack ?? ''),
    );
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="fixed inset-0 flex items-center justify-center p-6 bg-background">
          <div className="text-center max-w-md">
            <p className="text-lg font-medium text-foreground mb-2">Something went wrong</p>
            <p className="text-sm text-muted-foreground mb-6">
              Please refresh the page to continue.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"
            >
              Refresh
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
