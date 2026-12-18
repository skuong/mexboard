import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import { commands, type FileTransfers } from '@/bindings';
import { useAutoDownloadSettingStore } from '@/features/file-transfers/stores/auto-download-setting-store';
import { useFileTransfersStore } from '@/features/file-transfers/stores/file-transfers-store';

/** Matches publish.rs. */
const CHANGED_EVENT = 'file-transfers::changed';

/** Keeps the window's list of transfers in step with Rust. Mount once. */
export function useFileTransferEvents() {
	const replace = useFileTransfersStore((state) => state.replace);
	const loadAutoDownloadSetting = useAutoDownloadSettingStore((state) => state.load);

	useEffect(() => {
		void loadAutoDownloadSetting();
		void commands.listFileTransfers().then(replace);
		const stopListening = listen<FileTransfers>(CHANGED_EVENT, (event) => replace(event.payload));
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [replace, loadAutoDownloadSetting]);
}
