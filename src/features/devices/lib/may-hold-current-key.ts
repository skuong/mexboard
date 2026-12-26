import type { SyncEncryptionStatus } from '@/bindings';
import type { UserDevice } from '@/features/devices/lib/fetch-user-devices';

/** Whether the device can have the key that the account's clips are sealed with now. */
export function mayHoldCurrentKey(
	device: Pick<UserDevice, 'syncKeyState'>,
	encryptionState: SyncEncryptionStatus['state'],
): boolean {
	const isAccountEncrypted =
		encryptionState === 'on' ||
		encryptionState === 'needs-approval' ||
		encryptionState === 'check-security-code';
	return (
		isAccountEncrypted && (device.syncKeyState === 'current' || device.syncKeyState === 'unknown')
	);
}
