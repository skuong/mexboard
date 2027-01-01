import { useEffect } from 'react';
import { commands } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

export function useThisDeviceRegistration() {
	const server = useSyncServer();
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
