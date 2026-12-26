import type { SyncEncryptionStatus } from '@/bindings';

export const ENCRYPTION_STATE_LABEL: Record<SyncEncryptionStatus['state'], string> = {
	on: 'On',
	off: 'Off',
	'turned-off-elsewhere': 'Paused',
	'needs-approval': 'Needs approval',
	'check-security-code': 'Check key',
	unknown: 'Not connected',
};
