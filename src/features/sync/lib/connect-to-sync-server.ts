import { commands } from '@/bindings';
import { getSyncServer } from '@/features/sync-encryption/lib/sync-server';

/**
 * Opens the live sync connection. Encryption is prepared first, so a
 * first-time user has it turned on before anything is synced.
 * Returns whether the connection opened.
 */
export async function connectToSyncServer(sessionToken: string): Promise<boolean> {
	const encryption = await commands.prepareSyncEncryption(getSyncServer(sessionToken));
	if (encryption.status === 'error') {
		console.error('Could not prepare end-to-end encryption:', encryption.error);
	}
	const result = await commands.connectWebsocket(
		import.meta.env.VITE_WEBSOCKET_BASE_URL,
		sessionToken,
	);
	if (result.status === 'error') {
		console.error('Could not connect to sync:', result.error);
		return false;
	}
	const files = await commands.startFileTransfers(getSyncServer(sessionToken));
	if (files.status === 'error') console.error('Could not start file transfers:', files.error);
	return true;
}
