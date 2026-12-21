import { useQueryClient } from '@tanstack/react-query';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { useEffect } from 'react';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

const HISTORY_CHANGED_BY_COPY_OR_MXB = 'clipboard::history-changed';
const CLIP_RECEIVED_FROM_ANOTHER_DEVICE = 'ws::new-clipboard';

export function useRefreshHistoryOnChange() {
	const queryClient = useQueryClient();

	useEffect(() => {
		const currentWindow = getCurrentWebviewWindow();
		const refreshHistory = () =>
			queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });
		const listeners = [HISTORY_CHANGED_BY_COPY_OR_MXB, CLIP_RECEIVED_FROM_ANOTHER_DEVICE].map(
			(event) => currentWindow.listen(event, refreshHistory),
		);
		return () => {
			for (const listener of listeners) {
				void listener.then((unlisten) => unlisten());
			}
		};
	}, [queryClient]);
}
