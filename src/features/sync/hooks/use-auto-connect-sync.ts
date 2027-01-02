import { useEffect } from 'react';
import { hasNoPlanForSync } from '@/features/sync/lib/has-no-plan-for-sync';
import { startSync } from '@/features/sync/lib/start-and-stop-sync';
import { isSyncTurnedOff } from '@/features/sync/lib/sync-turned-off';
import { useAutoConnectSettingStore } from '@/features/sync/stores/auto-connect-setting-store';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';

export function useAutoConnectSync() {
	const server = useSyncServer();
	const { connectAutomatically, loaded, load } = useAutoConnectSettingStore();

	useEffect(() => {
		void load();
	}, [load]);

	useEffect(() => {
		if (!server || !loaded || !connectAutomatically || isSyncTurnedOff()) return;
		let isCancelled = false;
		void hasNoPlanForSync().then((hasNoPlan) => {
			if (isCancelled || hasNoPlan || isSyncTurnedOff()) return;
			void startSync(server);
		});
		return () => {
			isCancelled = true;
		};
	}, [server, loaded, connectAutomatically]);
}
