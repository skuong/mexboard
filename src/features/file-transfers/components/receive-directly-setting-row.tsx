import { platform } from '@tauri-apps/plugin-os';
import { Wifi } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { receiveFilesDirectlySetting } from '@/features/file-transfers/settings/receive-files-directly-setting';
import { useAutoDownloadSettingStore } from '@/features/file-transfers/stores/auto-download-setting-store';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

const LABEL = 'Receive directly on the same network';

/** Off on Windows and macOS, where nobody has tried it yet. */
export function ReceiveDirectlySettingRow() {
	if (platform() !== 'linux') return null;
	return <ReceiveDirectlySwitchRow />;
}

function ReceiveDirectlySwitchRow() {
	const { value: isOn, setValue: setIsOn } = useStoredSetting(receiveFilesDirectlySetting);
	const savesFilesAutomatically = useAutoDownloadSettingStore((state) => state.downloadsSmallFiles);

	return (
		<SettingsRow
			icon={Wifi}
			label={LABEL}
			description={
				savesFilesAutomatically
					? 'Files from your phone skip the server and save on their own, large ones too'
					: 'Needs automatic downloads, since these files save on their own'
			}
		>
			<Switch
				checked={savesFilesAutomatically && (isOn ?? receiveFilesDirectlySetting.defaultValue)}
				disabled={!savesFilesAutomatically}
				onCheckedChange={setIsOn}
				aria-label={LABEL}
				className="cursor-pointer"
			/>
		</SettingsRow>
	);
}
