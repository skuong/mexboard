import { useQuery, useQueryClient } from '@tanstack/react-query';
import { commands, type GlobalShortcutAction } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { useWindowEvent } from '@/hooks/use-window-event';

export const GLOBAL_SHORTCUT_PRESSED_EVENT = 'global-shortcut-pressed';

const PASTE_FINISHED_EVENT = 'paste-history-in-order-finished';

export type ShortcutPressed = { action: GlobalShortcutAction };

export function useGlobalShortcutStatus(action: GlobalShortcutAction) {
	return useQuery({
		queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS, action],
		queryFn: () => commands.getGlobalShortcutStatus(action),
	});
}

export function useRefreshShortcutStatusOnPress() {
	const queryClient = useQueryClient();
	const refresh = () =>
		queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] });

	useWindowEvent(GLOBAL_SHORTCUT_PRESSED_EVENT, refresh);
	useWindowEvent(PASTE_FINISHED_EVENT, refresh);
}
