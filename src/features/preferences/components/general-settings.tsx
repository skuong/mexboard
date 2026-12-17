import { ClipboardSettingsGroup } from '@/features/preferences/components/clipboard-settings-group';
import { TabsSettingsGroup } from '@/features/preferences/components/tabs-settings-group';

export function GeneralSettings() {
	return (
		<>
			<ClipboardSettingsGroup />
			<TabsSettingsGroup />
		</>
	);
}
