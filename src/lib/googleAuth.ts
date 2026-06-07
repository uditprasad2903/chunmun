import type { User } from '@/types';

// ─── Google Client ID ──────────────────────────────────────────

export function getGoogleClientId(): string {
  return import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
}

export function isGoogleConfigured(): boolean {
  const id = getGoogleClientId();
  return !!id && id !== 'your-google-client-id-here';
}

// ─── JWT / Token Decoder ──────────────────────────────────────

function decodeJwt(token: string): Record<string, unknown> {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    throw new Error('Invalid JWT token');
  }
}

// ─── Convert Google payload → Chunmun User ─────────────────────

export function googleCredentialToUser(credential: string): User {
  const p = decodeJwt(credential);
  return {
    id: `google-${p.sub}`,
    name:
      (p.name as string) ||
      `${p.given_name || ''} ${p.family_name || ''}`.trim() ||
      'Google User',
    email: p.email as string,
    avatar: p.picture as string | undefined,
    role: 'user',
    emailVerified: (p.email_verified as boolean) !== false,
    phoneVerified: false,
    createdAt: new Date().toISOString(),
  };
}

export function getGoogleUserId(email: string): string {
  return `google-${email}`;
}

export function isGoogleUser(user: User | null): boolean {
  return (user?.id?.startsWith('google-')) ?? false;
}

// ─── Google OAuth 2.0 Token Client (popup-based) ──────────────

type Callback = (user: User) => void;

/**
 * Uses google.accounts.oauth2.initTokenClient to open a real
 * Google sign-in popup window. Returns a cleanup function.
 */
export function initGoogleSignIn(
  onSuccess: Callback,
  onError?: (msg: string) => void
): () => void {
  const clientId = getGoogleClientId();
  if (!isGoogleConfigured()) return () => {};

  let attempts = 0;
  let timer: ReturnType<typeof setTimeout>;

  const tryInit = () => {
    attempts++;
    const g = (window as any).google;

    if (!g?.accounts?.oauth2) {
      if (attempts < 40) {
        timer = setTimeout(tryInit, 250);
      } else {
        onError?.('Google script load timeout — please refresh the page');
      }
      return;
    }

    try {
      const client = g.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'email profile openid',
        callback: (response: any) => {
          if (response.error) {
            onError?.(response.error_description || response.error);
            return;
          }
          try {
            // response.access_token ke saath user info fetch karo
            fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${response.access_token}` },
            })
              .then((res) => {
                if (!res.ok) throw new Error('Failed to fetch user info');
                return res.json();
              })
              .then((profile: any) => {
                const user: User = {
                  id: `google-${profile.sub}`,
                  name: profile.name || 'Google User',
                  email: profile.email,
                  avatar: profile.picture,
                  role: 'user',
                  emailVerified: profile.email_verified !== 'false',
                  phoneVerified: false,
                  createdAt: new Date().toISOString(),
                };
                onSuccess(user);
              })
              .catch((err) => onError?.(err.message));
          } catch (err: any) {
            onError?.(err.message);
          }
        },
        error_callback: (error: any) => {
          onError?.(error?.message || 'Google sign-in failed');
        },
      });

      // Store the client so we can use it later
      (window as any).__googleTokenClient = client;
    } catch (err: any) {
      onError?.(err.message);
    }
  };

  tryInit();

  return () => {
    clearTimeout(timer);
    delete (window as any).__googleTokenClient;
  };
}

/**
 * Trigger the Google sign-in popup.
 */
export function triggerGoogleSignIn(): void {
  const client = (window as any).__googleTokenClient;
  if (!client) {
    console.error('Google token client not yet initialized');
    return;
  }
  client.requestAccessToken();
}

// ─── TypeScript globals ────────────────────────────────────────

declare global {
  interface Window {
    __googleTokenClient?: any;
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (cfg: {
            client_id: string;
            scope: string;
            callback: (resp: any) => void;
            error_callback?: (err: any) => void;
          }) => { requestAccessToken: () => void };
        };
        id: {
          initialize: (cfg: Record<string, unknown>) => void;
          prompt: (cb?: (n: any) => void) => void;
          renderButton: (el: HTMLElement, cfg: Record<string, unknown>) => void;
          cancel: () => void;
        };
      };
    };
  }
}
