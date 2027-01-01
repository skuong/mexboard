import { useMemo } from 'react';
import type { SyncServer } from '@/bindings';
import { useAuthBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import { getSyncServer } from '@/features/sync-encryption/lib/sync-server';

export function useSyncServer(): SyncServer | null {
	const token = useAuthBearerTokenStore((state) => state.token);
	return useMemo(() => (token ? getSyncServer(token) : null), [token]);
}
