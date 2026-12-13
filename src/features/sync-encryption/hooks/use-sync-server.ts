import { useMemo } from 'react';
import type { SyncServer } from '@/bindings';
import { useAuthBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import { getSyncServer } from '@/features/sync-encryption/lib/sync-server';

/**
 * The sync server to call, or null while signed out. The same object is kept
 * until the token changes, so effects that depend on it don't run again on
 * every render.
 */
export function useSyncServer(): SyncServer | null {
	const token = useAuthBearerTokenStore((state) => state.token);
	return useMemo(() => (token ? getSyncServer(token) : null), [token]);
}
