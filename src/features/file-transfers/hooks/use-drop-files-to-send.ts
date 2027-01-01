import { getCurrentWebview } from '@tauri-apps/api/webview';
import { useEffect, useState } from 'react';
import { useSendFilesDialogStore } from '@/features/file-transfers/stores/send-files-dialog-store';

export function useDropFilesToSend(): number {
	const [draggedCount, setDraggedCount] = useState(0);
	const openDialog = useSendFilesDialogStore((state) => state.open);

	useEffect(() => {
		const stopListening = getCurrentWebview().onDragDropEvent(({ payload }) => {
			if (payload.type === 'enter') setDraggedCount(payload.paths.length);
			if (payload.type === 'leave') setDraggedCount(0);
			if (payload.type === 'drop') {
				setDraggedCount(0);
				if (payload.paths.length > 0) openDialog(payload.paths);
			}
		});
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [openDialog]);

	return draggedCount;
}
