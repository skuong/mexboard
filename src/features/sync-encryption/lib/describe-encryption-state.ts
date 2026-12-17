import type { SyncEncryptionStatus } from '@/bindings';

/** A one- or two-word summary of end-to-end encryption, for the Cloud overview. */
export const ENCRYPTION_STATE_LABEL: Record<SyncEncryptionStatus['state'], string> = {
	on: 'On',
	off: 'Off',
	'turned-off-elsewhere': 'Paused',
	'needs-approval': 'Needs approval',
	'check-security-code': 'Check code',
	unknown: 'Not connected',
};
