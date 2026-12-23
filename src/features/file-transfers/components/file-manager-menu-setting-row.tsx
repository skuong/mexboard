import { platform } from '@tauri-apps/plugin-os';
import { Send } from 'lucide-react';
import { useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { useFileManagerMenuSettingStore } from '@/features/file-transfers/stores/file-manager-menu-setting-store';
import { SettingsRow } from '@/features/preferences/components/settings-row';

const LABEL = 'Send to device in the file manager';

/** Only COSMIC Files has the entry so far, so the row shows on Linux alone. */
export function FileManagerMenuSettingRow() {
	if (platform() !== 'linux') return null;
	return <FileManagerMenuSwitchRow />;
}

function FileManagerMenuSwitchRow() {
	const { isOn, problem, load, setIsOn } = useFileManagerMenuSettingStore();

	useEffect(() => {
		void load();
	}, [load]);

	return (
		<SettingsRow
			icon={Send}
			label={LABEL}
			description={problem ?? "Adds Send to device to COSMIC Files' right-click menu"}
		>
			<Switch
				checked={isOn}
				onCheckedChange={(checked) => void setIsOn(checked)}
				aria-label={LABEL}
				className="cursor-pointer"
			/>
		</SettingsRow>
	);
}
