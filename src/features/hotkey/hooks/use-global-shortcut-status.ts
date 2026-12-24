import { useQuery, useQueryClient } from '@tanstack/react-query';
import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import { commands, type GlobalShortcutAction } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/** Matches PRESSED_EVENT in shortcuts/presses.rs. */
export const GLOBAL_SHORTCUT_PRESSED_EVENT = 'global-shortcut-pressed';

/** The event's payload. Matches ShortcutPressed in shortcuts/presses.rs. */
export type ShortcutPressed = { action: GlobalShortcutAction };

/** Who owns the shortcut's keys, and when it last reached Mexboard. */
export function useGlobalShortcutStatus(action: GlobalShortcutAction) {
	return useQuery({
		queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS, action],
		queryFn: () => commands.getGlobalShortcutStatus(action),
	});
}

/** Refreshes every shortcut's status when one is pressed. Use it once per screen. */
export function useRefreshShortcutStatusOnPress() {
	const queryClient = useQueryClient();

	useEffect(() => {
		const stopListening = listen(GLOBAL_SHORTCUT_PRESSED_EVENT, () =>
			queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] }),
		);
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [queryClient]);
}
