import type { SyncServer } from '@/bindings';

/** The sync server's address and the session token the encryption commands sign in with. */
export function getSyncServer(sessionToken: string): SyncServer {
	return { apiBaseUrl: import.meta.env.VITE_BETTER_AUTH_BASE_URL, sessionToken };
}
