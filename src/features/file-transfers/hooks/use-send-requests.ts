import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import { commands } from '@/bindings';
import { useSendFilesDialogStore } from '@/features/file-transfers/stores/send-files-dialog-store';

const SEND_REQUESTED_EVENT = 'file-transfers::send-requested';

export function useSendRequests() {
	useEffect(() => {
		const stopListening = listen(SEND_REQUESTED_EVENT, () => void openRequestedFiles());
		void stopListening.then(openRequestedFiles);
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, []);
}

async function openRequestedFiles() {
	const requestedPaths = await commands.takeSendRequests();
	if (requestedPaths.length === 0) return;
	const { paths: pathsInDialog, open } = useSendFilesDialogStore.getState();
	open([...new Set([...(pathsInDialog ?? []), ...requestedPaths])]);
}
