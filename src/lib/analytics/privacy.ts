const PII_KEYS = new Set([
  'email', 'name', 'phone', 'password', 'token', 'address',
  'authorization', 'bearer', 'secret', 'key', 'credential', 'full_name',
]);

const PII_PATTERNS: RegExp[] = [
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
  /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g,
];

const MAX_STRING_LENGTH = 500;

function scrubString(value: string): string {
  let result = value.length > MAX_STRING_LENGTH ? value.substring(0, MAX_STRING_LENGTH) : value;
  for (const pattern of PII_PATTERNS) {
    result = result.replace(pattern, '[REDACTED]');
  }
  return result;
}

export function scrubPII(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (PII_KEYS.has(key.toLowerCase())) continue;
    if (typeof value === 'string') {
      result[key] = scrubString(value);
    } else if (Array.isArray(value)) {
      result[key] = value;
    } else if (typeof value === 'object' && value !== null) {
      result[key] = scrubPII(value as Record<string, unknown>);
    } else {
      result[key] = value;
    }
  }
  return result;
}

// Belt-and-suspenders check used by crisis.ts before inserting into crisis_events
export function assertNoUserIdHash(props: Record<string, unknown>): void {
  if ('user_id_hash' in props || 'user_id' in props) {
    throw new Error('Crisis events must not contain user identity fields');
  }
}

export function coarsenUserAgent(): string {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('iphone') || ua.includes('ipad')) return 'safari-ios';
  if (ua.includes('android') && ua.includes('chrome')) return 'chrome-android';
  if (ua.includes('android')) return 'android';
  if (ua.includes('firefox')) return 'firefox-desktop';
  if (ua.includes('safari') && !ua.includes('chrome')) return 'safari-desktop';
  if (ua.includes('chrome')) return 'chrome-desktop';
  return 'unknown';
}
