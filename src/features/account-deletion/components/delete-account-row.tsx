import { UserX } from 'lucide-react';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';

export function DeleteAccountRow() {
	const openCloudPage = useSettingsViewStore((state) => state.openCloudPage);

	return (
		<SettingsButtonRow
			icon={UserX}
			label="Delete account"
			isDestructive
			showChevron
			onClick={() => openCloudPage('delete-account')}
		/>
	);
}
