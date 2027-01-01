import { useEffect } from 'react';
import { commands, type FileTransfers } from '@/bindings';
import { useAutoDownloadSettingStore } from '@/features/file-transfers/stores/auto-download-setting-store';
import { useFileTransfersStore } from '@/features/file-transfers/stores/file-transfers-store';
import { useWindowEvent } from '@/hooks/use-window-event';

const CHANGED_EVENT = 'file-transfers::changed';

export function useFileTransferEvents() {
	const replace = useFileTransfersStore((state) => state.replace);
	const loadAutoDownloadSetting = useAutoDownloadSettingStore((state) => state.load);

	useEffect(() => {
		void loadAutoDownloadSetting();
		void commands.listFileTransfers().then(replace);
	}, [replace, loadAutoDownloadSetting]);

	useWindowEvent<FileTransfers>(CHANGED_EVENT, replace);
}
