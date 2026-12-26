import { authClient } from '@/features/auth/lib/better-auth-client';
import { authBearerTokenStore } from '@/features/auth/stores/auth-bearer-token-store';
import { readThisDeviceId } from '@/features/devices/lib/read-this-device-id';
import { removeUserDevice } from '@/features/devices/lib/remove-user-device';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { forgetSyncTurnedOff } from '@/features/sync/lib/sync-turned-off';
import { useSyncConnectionStore } from '@/features/sync/stores/sync-connection-store';
import { getSyncServer } from '@/features/sync-encryption/lib/sync-server';

/** Signing out also has to work offline, so the server gets only this long to answer. */
const REMOVE_TIMEOUT_MS = 3_000;

/** Signs out and takes this computer off the account's devices. */
export async function signOut() {
	await removeThisComputer().catch((error) =>
		console.error('Could not take this computer off your devices:', error),
	);
	await endSignInHere();
}

/** Stops syncing first, so no connection keeps using the old session. */
export async function endSignInHere() {
	await useSyncConnectionStore.getState().disconnect();
	forgetSyncTurnedOff();
	useSettingsViewStore.getState().openCloudPage('overview');
	// This computer forgets the session even if the server can't be told.
	await authClient.signOut().catch((error) => console.error('Could not end the session:', error));
	await authBearerTokenStore.clear();
}

async function removeThisComputer() {
	const sessionToken = authBearerTokenStore.get();
	const deviceId = await readThisDeviceId();
	if (!sessionToken || !deviceId) return;
	const timeout = AbortSignal.timeout(REMOVE_TIMEOUT_MS);
	await removeUserDevice(getSyncServer(sessionToken), deviceId, timeout);
}
