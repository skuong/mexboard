import { CheckEncryptionKeySection } from '@/features/sync-encryption/components/check-encryption-key-section';
import { EncryptionOffSection } from '@/features/sync-encryption/components/encryption-off-section';
import { EncryptionOnSection } from '@/features/sync-encryption/components/encryption-on-section';
import { TurnedOffElsewhereSection } from '@/features/sync-encryption/components/turned-off-elsewhere-section';
import { WaitingForApprovalSection } from '@/features/sync-encryption/components/waiting-for-approval-section';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

/** The encryption part of Settings > Cloud. Its state is only known once sync has reached the server. */
export function EncryptionSettingsSection() {
	const status = useSyncEncryptionStore((state) => state.status);

	switch (status.state) {
		case 'on':
			return <EncryptionOnSection keyCode={status.securityCode} />;
		case 'off':
			return <EncryptionOffSection />;
		case 'turned-off-elsewhere':
			return <TurnedOffElsewhereSection />;
		case 'needs-approval':
			return <WaitingForApprovalSection />;
		case 'check-security-code':
			return <CheckEncryptionKeySection keyCode={status.securityCode} />;
		case 'unknown':
			return (
				<p className="px-1 text-sm text-muted-foreground">
					Turn on sync to see your encryption settings.
				</p>
			);
	}
}
