import { commands, type SyncServer } from '@/bindings';

export async function startSync(server: SyncServer) {
	const started = await commands.startSync(import.meta.env.VITE_WEBSOCKET_BASE_URL, server);
	if (started.status === 'error') console.error('Could not start sync:', started.error);
}

export async function stopSync() {
	const stopped = await commands.stopSync();
	if (stopped.status === 'error') console.error('Could not stop sync:', stopped.error);
}
