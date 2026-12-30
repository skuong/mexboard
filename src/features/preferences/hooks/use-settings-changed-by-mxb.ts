import { useQueryClient } from '@tanstack/react-query';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { useEffect } from 'react';
import { themeSetting } from '@/features/appearance/theme-setting';
import { clipSeparatorSetting } from '@/features/clip-picking/lib/clip-separator';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { skipMarkedPasswordsSetting } from '@/features/clipboard/settings/skip-marked-passwords-setting';
import { useClipboardPerPageLimitStore } from '@/features/clipboard/stores/use-clipboard-per-page-limit-store';
import { DOWNLOAD_FOLDER_QUERY_KEY } from '@/features/downloads/hooks/use-download-folder';
import { saveDrawingsAutomaticallySetting } from '@/features/drawing-window/settings/save-drawings-automatically-setting';
import { shareFilesDirectlySetting } from '@/features/file-transfers/settings/share-files-directly-setting';
import { useAutoDownloadSettingStore } from '@/features/file-transfers/stores/auto-download-setting-store';
import { useFileManagerMenuSettingStore } from '@/features/file-transfers/stores/file-manager-menu-setting-store';
import { announceStoredSettingChange } from '@/features/preferences/lib/stored-setting';
import { copyReceivedClipsSetting } from '@/features/sync/settings/copy-received-clips-setting';
import { useAutoConnectSettingStore } from '@/features/sync/stores/auto-connect-setting-store';
import { useTabSettingsStore } from '@/features/tab/stores/tab-settings-store';

/** Sent by the app after `mxb settings set` or `reset` saved a setting. */
const SETTING_CHANGED_EVENT = 'settings::changed';

type ChangedSetting = {
	/** The setting's `mxb` name, such as `clipboard.perPage`. */
	key: string;
	value: unknown;
};

/** Shows settings that `mxb` changed, without waiting for the window to reopen. */
export function useSettingsChangedByMxb() {
	const queryClient = useQueryClient();

	useEffect(() => {
		const showChangedSetting = ({ key, value }: ChangedSetting) => {
			switch (key) {
				case 'clipboard.perPage':
					if (typeof value === 'number') {
						useClipboardPerPageLimitStore.setState({ perPageLimit: value });
					}
					return;
				case 'tabs.shown':
					void useTabSettingsStore.getState().load();
					return;
				case 'sync.connectAutomatically':
					void useAutoConnectSettingStore.getState().load();
					return;
				case 'sync.copyReceivedClips':
					void announceStoredSettingChange(copyReceivedClipsSetting.fileKey);
					return;
				case 'files.autoDownloadSmall':
					void useAutoDownloadSettingStore.getState().load();
					return;
				case 'files.shareDirectly':
					void announceStoredSettingChange(shareFilesDirectlySetting.fileKey);
					return;
				case 'files.fileManagerMenu':
					void useFileManagerMenuSettingStore.getState().load();
					return;
				case 'files.downloadFolder':
					void queryClient.invalidateQueries({ queryKey: DOWNLOAD_FOLDER_QUERY_KEY });
					return;
				case 'clipboard.pasteSeparator':
					void announceStoredSettingChange(clipSeparatorSetting.fileKey);
					return;
				case 'appearance.theme':
					// Every window shows the theme, so tell them all.
					void announceStoredSettingChange(themeSetting.fileKey);
					return;
				case 'clipboard.skipPasswords':
					void announceStoredSettingChange(skipMarkedPasswordsSetting.fileKey);
					return;
				case 'drawings.saveAutomatically':
					void announceStoredSettingChange(saveDrawingsAutomaticallySetting.fileKey);
					return;
				case 'shortcuts.toggleWindow':
				case 'shortcuts.pasteInOrder':
					void queryClient.invalidateQueries({ queryKey: [QUERY_KEY.HOTKEYS] });
					return;
			}
		};

		const stopListening = getCurrentWebviewWindow().listen<ChangedSetting>(
			SETTING_CHANGED_EVENT,
			(event) => showChangedSetting(event.payload),
		);
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [queryClient]);
}
