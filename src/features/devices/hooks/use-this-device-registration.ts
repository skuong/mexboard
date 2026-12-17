import { useEffect } from 'react';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

/**
 * Keeps this computer's entry in the account's device list current, so the
 * phone's Devices tab shows it and whether it holds the sync key. Runs once
 * the encryption status is known, and again whenever it changes.
 */
export function useThisDeviceRegistration() {
	const server = useSyncServer();
	// Changes with the state, and with the key while encryption is on.
	const encryptionStep = useSyncEncryptionStore(({ status }) =>
		status.state === 'on' ? `on:${status.securityCode}` : status.state,
	);

	useEffect(() => {
		if (!server || encryptionStep === 'unknown') return;
		void commands.registerThisDevice(server).then((result) => {
			if (result.status === 'error')
				console.error('Could not add this computer to your devices:', result.error);
		});
	}, [server, encryptionStep]);
}
