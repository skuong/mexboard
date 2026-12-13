import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import { commands, type KeyRequestPrompt, type SyncEncryptionStatus } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

/** Keeps the encryption store in step with what the Rust side reports. */
export function useSyncEncryptionEvents() {
	const server = useSyncServer();
	const isOn = useSyncEncryptionStore((state) => state.status.state === 'on');

	useEffect(() => {
		const store = useSyncEncryptionStore.getState();
		void commands.getSyncEncryptionStatus().then(store.setStatus);
		const listeners = [
			listen<SyncEncryptionStatus>('sync-encryption::status-changed', ({ payload }) =>
				store.setStatus(payload),
			),
			listen('sync-encryption::turned-on-here', () => store.setFirstStartNoticeOpen(true)),
			listen<KeyRequestPrompt>('sync-encryption::key-request', ({ payload }) =>
				store.addKeyRequestPrompt(payload),
			),
			listen<string>('sync-encryption::key-request-closed', ({ payload }) =>
				store.removeKeyRequestPrompt(payload),
			),
		];
		return () => {
			for (const listener of listeners) void listener.then((unlisten) => unlisten());
		};
	}, []);

	// Requests made while this computer was away arrive only through this list.
	useEffect(() => {
		if (!server || !isOn) return;
		void commands.listSyncKeyRequests(server).then((result) => {
			if (result.status === 'ok')
				useSyncEncryptionStore.getState().replaceKeyRequestPrompts(result.data);
		});
	}, [server, isOn]);
}
