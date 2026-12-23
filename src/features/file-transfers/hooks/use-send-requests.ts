import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import { commands } from '@/bindings';
import { useSendFilesDialogStore } from '@/features/file-transfers/stores/send-files-dialog-store';

/** Matches send_requests.rs. */
const SEND_REQUESTED_EVENT = 'file-transfers::send-requested';

/**
 * Opens the Send dialog for files another program asked to send, such as a
 * file manager's "Send to device" menu. Files asked for while the dialog is
 * open join the ones already in it. Mount once.
 */
export function useSendRequests() {
	useEffect(() => {
		const stopListening = listen(SEND_REQUESTED_EVENT, () => void openRequestedFiles());
		// Files asked for before the window loaded, such as the request that started Mexboard.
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
