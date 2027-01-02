import { CloudPageHeader } from '@/features/preferences/components/cloud-page-header';
import { EncryptionSettingsSection } from '@/features/sync-encryption/components/encryption-settings-section';

export function EncryptionPage() {
	return (
		<>
			<CloudPageHeader title="End-to-end encryption" />
			<EncryptionSettingsSection />
		</>
	);
}
