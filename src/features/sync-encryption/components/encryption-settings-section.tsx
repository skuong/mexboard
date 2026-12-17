import { CheckSecurityCodeSection } from '@/features/sync-encryption/components/check-security-code-section';
import { EncryptionOffSection } from '@/features/sync-encryption/components/encryption-off-section';
import { EncryptionOnSection } from '@/features/sync-encryption/components/encryption-on-section';
import { TurnedOffElsewhereSection } from '@/features/sync-encryption/components/turned-off-elsewhere-section';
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
		case 'turned-off-elsewhere':
			return <TurnedOffElsewhereSection />;
		case 'needs-approval':
			return <WaitingForApprovalSection />;
		case 'check-security-code':
			return <CheckSecurityCodeSection securityCode={status.securityCode} />;
		case 'unknown':
			return null;
	}
}
