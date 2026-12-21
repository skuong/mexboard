import { useQueryClient } from '@tanstack/react-query';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { useEffect } from 'react';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/** Events the app sends when the history changed outside this window. */
const HISTORY_CHANGE_EVENTS = [
	// A copy in another app, or a change made with `mxb`.
	'clipboard::history-changed',
	// A clip that arrived from another device.
	'ws::new-clipboard',
] as const;

/**
 * Reloads the history when it actually changes, instead of every time the
 * window opens, so opening it costs nothing and keeps the scroll position.
 */
export function useRefreshHistoryOnChange() {
	const queryClient = useQueryClient();

	useEffect(() => {
		const currentWindow = getCurrentWebviewWindow();
		const refreshHistory = () =>
			queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });
		const listening = HISTORY_CHANGE_EVENTS.map((event) =>
			currentWindow.listen(event, refreshHistory),
		);
		return () => {
			for (const listener of listening) {
				void listener.then((unlisten) => unlisten());
			}
		};
	}, [queryClient]);
}
