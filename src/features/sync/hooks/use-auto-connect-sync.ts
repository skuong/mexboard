import { useEffect } from 'react';
import { authClient } from '@/features/auth/lib/better-auth-client';
import { isSyncTurnedOff } from '@/features/sync/lib/sync-turned-off';
import { useAutoConnectSettingStore } from '@/features/sync/stores/auto-connect-setting-store';
import { useSyncConnectionStore } from '@/features/sync/stores/sync-connection-store';

/**
 * Connects to sync once the user is signed in with an active subscription,
 * unless they turned "Connect automatically" off. It runs once per sign-in
 * and after each refresh of the page, but never undoes turning sync off.
 */
export function useAutoConnectSync() {
	const { data: session } = authClient.useSession();
	const sessionToken = session?.session.token ?? null;
	const { connectAutomatically, loaded, load } = useAutoConnectSettingStore();

	useEffect(() => {
		void load();
	}, [load]);

	useEffect(() => {
		if (!sessionToken || !loaded || !connectAutomatically || isSyncTurnedOff()) return;
		let cancelled = false;
		void (async () => {
			const { refresh, connect } = useSyncConnectionStore.getState();
			await refresh();
			if (cancelled || useSyncConnectionStore.getState().isConnected) return;
			const { data: customer } = await authClient.customer.state();
			if (cancelled || !customer?.activeSubscriptions.length) return;
			await connect(sessionToken);
		})();
		return () => {
			cancelled = true;
		};
	}, [sessionToken, loaded, connectAutomatically]);
}
