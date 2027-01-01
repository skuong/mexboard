import { ApproveDeviceDialog } from '@/features/sync-encryption/components/approve-device-dialog';
import { FirstStartDialog } from '@/features/sync-encryption/components/first-start-dialog';
import { useSyncEncryptionEvents } from '@/features/sync-encryption/hooks/use-sync-encryption-events';

export function SyncEncryptionDialogs() {
	useSyncEncryptionEvents();
	return (
		<>
			<FirstStartDialog />
			<ApproveDeviceDialog />
		</>
	);
}
