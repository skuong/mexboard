import { ApproveDeviceDialog } from '@/features/sync-encryption/components/approve-device-dialog';
import { FirstStartDialog } from '@/features/sync-encryption/components/first-start-dialog';
import { useSyncEncryptionEvents } from '@/features/sync-encryption/hooks/use-sync-encryption-events';

/** Mounted once in the main window: listens for encryption events and shows their dialogs. */
export function SyncEncryptionDialogs() {
	useSyncEncryptionEvents();
	return (
		<>
			<FirstStartDialog />
			<ApproveDeviceDialog />
		</>
	);
}
