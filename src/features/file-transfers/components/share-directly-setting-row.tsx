import { platform } from '@tauri-apps/plugin-os';
import { Wifi } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { shareFilesDirectlySetting } from '@/features/file-transfers/settings/share-files-directly-setting';
import { useAutoDownloadSettingStore } from '@/features/file-transfers/stores/auto-download-setting-store';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

const LABEL = 'Share directly on the same network';

/** Off on Windows and macOS, where nobody has tried it yet. */
export function ShareDirectlySettingRow() {
	if (platform() !== 'linux') return null;
	return <ShareDirectlySwitchRow />;
}

function ShareDirectlySwitchRow() {
	const { value: isOn, setValue: setIsOn } = useStoredSetting(shareFilesDirectlySetting);
	const savesFilesAutomatically = useAutoDownloadSettingStore((state) => state.downloadsSmallFiles);

	return (
		<SettingsRow
			icon={Wifi}
			label={LABEL}
			description={
				savesFilesAutomatically
					? 'Files to and from your phone skip the server. Ones you receive save on their own, large ones too'
					: 'Files to your phone skip the server. Turn on automatic downloads to receive this way too'
			}
		>
			<Switch
				checked={isOn ?? shareFilesDirectlySetting.defaultValue}
				onCheckedChange={setIsOn}
				aria-label={LABEL}
				className="cursor-pointer"
			/>
		</SettingsRow>
	);
}
