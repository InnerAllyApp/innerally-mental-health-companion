import { supabase } from '@/integrations/supabase/client';
import type { EventMap, EventName } from './events';
import { getClientId } from './identity';
import { scrubPII } from './privacy';

const APP_VERSION = (import.meta as Record<string, unknown> & { env?: Record<string, string> }).env?.VITE_APP_VERSION ?? '1.0.0';
const QUEUE_KEY = 'innerally_event_queue';
const MAX_BUFFER = 10;
const FLUSH_INTERVAL_MS = 2000;

type EventRow = {
  event_name: string;
  event_properties: Record<string, unknown>;
  user_id_hash: string | null;
  session_id: string | null;
  client_id: string;
  app_version: string;
  occurred_at: string;
};

let buffer: EventRow[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let _sessionId: string | null = null;
let _userIdHash: string | null = null;

export function setCurrentSessionId(id: string | null): void {
  _sessionId = id;
}

export function setCurrentUserIdHash(hash: string | null): void {
  _userIdHash = hash;
}

function buildRow(name: string, properties: Record<string, unknown>): EventRow {
  return {
    event_name: name,
    event_properties: scrubPII(properties),
    user_id_hash: _userIdHash,
    session_id: _sessionId,
    client_id: getClientId(),
    app_version: APP_VERSION,
    occurred_at: new Date().toISOString(),
  };
}

function loadQueue(): EventRow[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function clearQueue(): void {
  try { localStorage.removeItem(QUEUE_KEY); } catch { /* ignored */ }
}

function persistQueue(rows: EventRow[]): void {
  try {
    const existing = loadQueue();
    localStorage.setItem(QUEUE_KEY, JSON.stringify([...existing, ...rows]));
  } catch { /* ignored */ }
}

async function flushRows(rows: EventRow[]): Promise<void> {
  if (rows.length === 0) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('events' as any) as any).insert(rows);
  } catch (err) {
    persistQueue(rows);
    console.warn('[analytics] flush failed, queued for retry', err);
  }
}

async function flush(): Promise<void> {
  if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
  const queued = loadQueue();
  const rows = [...queued, ...buffer];
  buffer = [];
  clearQueue();
  await flushRows(rows);
}

function scheduleFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(() => { flushTimer = null; flush(); }, FLUSH_INTERVAL_MS);
}

export function installFlushHandlers(): void {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
  window.addEventListener('beforeunload', () => flush());
  // Retry events queued from previous sessions
  const queued = loadQueue();
  if (queued.length > 0) {
    clearQueue();
    buffer.push(...queued);
    scheduleFlush();
  }
}

export function track<N extends EventName>(name: N, properties: EventMap[N]): void {
  buffer.push(buildRow(name, properties as Record<string, unknown>));
  if (buffer.length >= MAX_BUFFER) {
    flush();
  } else {
    scheduleFlush();
  }
}

// Use for events that must reach the server before navigation
export function trackImmediate<N extends EventName>(name: N, properties: EventMap[N]): Promise<void> {
  return flushRows([buildRow(name, properties as Record<string, unknown>)]);
}
