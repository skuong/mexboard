import type { SyncServer } from '@/bindings';

export function getSyncServer(sessionToken: string): SyncServer {
	return { apiBaseUrl: import.meta.env.VITE_BETTER_AUTH_BASE_URL, sessionToken };
}
