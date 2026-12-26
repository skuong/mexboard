import { authClient } from '@/features/auth/lib/better-auth-client';
import { authBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { forgetSyncTurnedOff } from '@/features/sync/lib/sync-turned-off';
import { useSyncConnectionStore } from '@/features/sync/stores/sync-connection-store';

/** Stops syncing first, so no connection keeps using the old session. */
export async function signOut() {
	await useSyncConnectionStore.getState().disconnect();
	forgetSyncTurnedOff();
	useSettingsViewStore.getState().openCloudPage('overview');
	await authClient.signOut();
	await authBearerTokenStore.clear();
}
