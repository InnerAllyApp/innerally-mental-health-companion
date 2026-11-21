const CLIENT_ID_KEY = 'innerally_client_id';
const SALT_KEY = 'innerally_analytics_salt';

let cachedHash: string | null = null;

export function getClientId(): string {
  let id = localStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
}

function getInstallSalt(): string {
  let salt = localStorage.getItem(SALT_KEY);
  if (!salt) {
    const bytes = crypto.getRandomValues(new Uint8Array(24));
    salt = btoa(String.fromCharCode(...bytes));
    localStorage.setItem(SALT_KEY, salt);
  }
  return salt;
}

// Per-install salt means same user on two devices gets different hashes.
// Accepted trade-off: stronger pseudonymization over cross-device joinability.
export async function hashUserId(authUid: string): Promise<string> {
  if (cachedHash) return cachedHash;
  const salt = getInstallSalt();
  const input = new TextEncoder().encode(authUid + ':' + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', input);
  cachedHash = btoa(String.fromCharCode(...new Uint8Array(hashBuffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
    .substring(0, 22);
  return cachedHash;
}

export function clearIdentity(): void {
  cachedHash = null;
}
