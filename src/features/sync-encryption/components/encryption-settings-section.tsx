import { EncryptionOffSection } from '@/features/sync-encryption/components/encryption-off-section';
import { EncryptionOnSection } from '@/features/sync-encryption/components/encryption-on-section';
import { WaitingForApprovalSection } from '@/features/sync-encryption/components/waiting-for-approval-section';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

/** The encryption part of Settings > Cloud. Hidden until the server has been reached. */
export function EncryptionSettingsSection() {
	const status = useSyncEncryptionStore((state) => state.status);

	switch (status.state) {
		case 'on':
			return <EncryptionOnSection securityCode={status.securityCode} />;
		case 'off':
			return <EncryptionOffSection />;
		case 'needs-approval':
			return <WaitingForApprovalSection />;
		case 'unknown':
			return null;
	}
}
