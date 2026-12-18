import { revealItemInDir } from '@tauri-apps/plugin-opener';
import { Download, FolderOpen } from 'lucide-react';
import { useEffect, useState } from 'react';
import { commands } from '@/bindings';
import { Switch } from '@/components/ui/switch';
import { useAutoDownloadSettingStore } from '@/features/file-transfers/stores/auto-download-setting-store';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow, SettingsRow } from '@/features/preferences/components/settings-row';

/** Settings > Cloud > Files: automatic downloads, and where received files go. */
export function FilesSettingsGroup() {
	const { downloadsSmallFiles, setDownloadsSmallFiles } = useAutoDownloadSettingStore();
	const [folder, setFolder] = useState<string | null>(null);

	useEffect(() => {
		void commands.receivedFilesFolder().then((result) => {
			if (result.status === 'ok') setFolder(result.data);
		});
	}, []);

	return (
		<SettingsGroup title="Files">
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
			<SettingsButtonRow
				icon={FolderOpen}
				label="Received files"
				description={folder ?? 'Downloads/Mexboard'}
				disabled={!folder}
				onClick={() => folder && void revealItemInDir(folder).catch(() => undefined)}
			/>
		</SettingsGroup>
	);
}
