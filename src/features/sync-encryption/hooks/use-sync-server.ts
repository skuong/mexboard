import type { SyncServer } from '@/bindings';
import { useAuthBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import { getSyncServer } from '@/features/sync-encryption/lib/sync-server';

/** The sync server to call, or null while signed out. */
export function useSyncServer(): SyncServer | null {
	const token = useAuthBearerTokenStore((state) => state.token);
	return token ? getSyncServer(token) : null;
}
