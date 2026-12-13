import { create } from 'zustand';
import { commands } from '@/bindings';
import { connectToSyncServer } from '@/features/sync/lib/connect-to-sync-server';

type SyncConnectionState = {
	isConnected: boolean;
	isConnecting: boolean;
	connect: (sessionToken: string) => Promise<void>;
	disconnect: () => Promise<void>;
	/** Reads the connection state again from the Rust side. */
	refresh: () => Promise<void>;
};

/** Whether this app is connected to the sync server, shared by every screen. */
export const useSyncConnectionStore = create<SyncConnectionState>()((set, get) => ({
	isConnected: false,
	isConnecting: false,

	connect: async (sessionToken) => {
		if (get().isConnecting) return;
		set({ isConnecting: true });
		const isConnected = await connectToSyncServer(sessionToken);
		set({ isConnected, isConnecting: false });
	},

	disconnect: async () => {
		const result = await commands.disconnectWebsocket();
		if (result.status === 'ok') set({ isConnected: false });
	},

	refresh: async () => {
		const result = await commands.isWebsocketConnected();
		set({ isConnected: result.status === 'ok' && result.data });
	},
}));
