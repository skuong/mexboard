import { revealItemInDir } from '@tauri-apps/plugin-opener';
import { FolderDown, FolderOpen, RotateCcw } from 'lucide-react';
import type { DownloadFolder } from '@/bindings';
import { Button } from '@/components/ui/button';
import { useDownloadFolder } from '@/features/downloads/hooks/use-download-folder';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow, SettingsRow } from '@/features/preferences/components/settings-row';

/** Settings > General > Downloads: where received files and exports are saved. */
export function DownloadsSettingsGroup() {
	const { folder, errorMessage, isChanging, chooseFolder, goBackToDownloads } = useDownloadFolder();

	return (
		<SettingsGroup title="Downloads" footer={folder && <FolderNote folder={folder} />}>
			<SettingsRow
				icon={FolderDown}
				label="Download folder"
				description={<FolderDescription folder={folder} errorMessage={errorMessage} />}
			>
				<Button variant="outline" size="sm" disabled={isChanging} onClick={chooseFolder}>
					Change…
				</Button>
			</SettingsRow>
			<SettingsButtonRow
				icon={FolderOpen}
				label="Show in file manager"
				disabled={!folder || folder.isMissing}
				onClick={() => folder && void revealItemInDir(folder.path).catch(() => undefined)}
			/>
			{folder?.isChosen && (
				<SettingsButtonRow
					icon={RotateCcw}
					label="Save in Downloads instead"
					disabled={isChanging}
					onClick={goBackToDownloads}
				/>
			)}
		</SettingsGroup>
	);
}

type FolderDescriptionProps = { folder?: DownloadFolder; errorMessage?: string };

function FolderDescription({ folder, errorMessage }: FolderDescriptionProps) {
	if (errorMessage) return <span className="text-destructive">{errorMessage}</span>;
	if (!folder) return 'Loading…';
	if (folder.isMissing) {
		return <span className="text-destructive">{folder.path} isn't there anymore</span>;
	}
	return <span className="break-all">{folder.path}</span>;
}

function FolderNote({ folder }: { folder: DownloadFolder }) {
	return folder.isChosen
		? 'Files from your devices and presentation exports are saved here.'
		: 'Files from your devices go in a Mexboard folder inside it. Presentation exports go in it directly.';
}
