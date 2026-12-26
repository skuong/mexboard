import { useEffect } from 'react';
import { commands, type KeyRequestPrompt, type SyncEncryptionStatus } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';
import { useWindowEvent } from '@/hooks/use-window-event';

/** Keeps the encryption store in step with what the Rust side reports. */
export function useSyncEncryptionEvents() {
	const server = useSyncServer();
	const isOn = useSyncEncryptionStore((state) => state.status.state === 'on');

	const { setStatus, setFirstStartNoticeOpen, addKeyRequestPrompt, removeKeyRequestPrompt } =
		useSyncEncryptionStore.getState();

	useEffect(() => {
		void commands.getSyncEncryptionStatus().then(setStatus);
	}, [setStatus]);

	useWindowEvent<SyncEncryptionStatus>('sync-encryption::status-changed', setStatus);
	useWindowEvent('sync-encryption::turned-on-here', () => setFirstStartNoticeOpen(true));
	useWindowEvent<KeyRequestPrompt>('sync-encryption::key-request', addKeyRequestPrompt);
	useWindowEvent<string>('sync-encryption::key-request-closed', removeKeyRequestPrompt);

	// Requests made while this computer was away arrive only through this list.
	useEffect(() => {
		if (!server || !isOn) return;
		void commands.listSyncKeyRequests(server).then((result) => {
			if (result.status === 'ok')
				useSyncEncryptionStore.getState().replaceKeyRequestPrompts(result.data);
		});
	}, [server, isOn]);
}
