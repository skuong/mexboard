import type { SyncEncryptionStatus } from '@/bindings';
import type { UserDevice } from '@/features/devices/lib/fetch-user-devices';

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
