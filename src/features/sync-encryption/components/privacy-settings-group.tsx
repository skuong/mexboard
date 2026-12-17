import { ShieldCheck } from 'lucide-react';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { ENCRYPTION_STATE_LABEL } from '@/features/sync-encryption/lib/describe-encryption-state';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

/** The end-to-end encryption row. Its details open on their own page. */
export function PrivacySettingsGroup() {
	const state = useSyncEncryptionStore((store) => store.status.state);
	const openCloudPage = useSettingsViewStore((store) => store.openCloudPage);

	return (
		<SettingsGroup title="Privacy">
			<SettingsButtonRow
				icon={ShieldCheck}
				label="End-to-end encryption"
				description="Only your devices can read your clips"
				value={ENCRYPTION_STATE_LABEL[state]}
				showChevron
				disabled={state === 'unknown'}
				onClick={() => openCloudPage('encryption')}
			/>
		</SettingsGroup>
	);
}
