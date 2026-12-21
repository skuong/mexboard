import { Download } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useAutoDownloadSettingStore } from '@/features/file-transfers/stores/auto-download-setting-store';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';

/** Settings > Cloud > Files: automatic downloads. Where they go is under General. */
export function FilesSettingsGroup() {
	const { downloadsSmallFiles, setDownloadsSmallFiles } = useAutoDownloadSettingStore();

	return (
		<SettingsGroup title="Files" footer="Change where files are saved in General > Downloads.">
			<SettingsRow
				icon={Download}
				label="Download small files automatically"
				description="Files under 25 MB from your devices save on their own"
			>
				<Switch
					checked={downloadsSmallFiles}
					onCheckedChange={setDownloadsSmallFiles}
					aria-label="Download small files automatically"
					className="cursor-pointer"
				/>
			</SettingsRow>
		</SettingsGroup>
	);
}
