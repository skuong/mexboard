import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import { usePressedShortcutsStore } from '@/features/first-run/stores/pressed-shortcuts-store';
import {
	GLOBAL_SHORTCUT_PRESSED_EVENT,
	type ShortcutPressed,
} from '@/features/hotkey/hooks/use-global-shortcut-status';

/** Notes each shortcut that reaches Mexboard while the setup is open. Use it once. */
export function useTrackShortcutPresses() {
	const markPressed = usePressedShortcutsStore((state) => state.markPressed);

	useEffect(() => {
		const stopListening = listen<ShortcutPressed>(GLOBAL_SHORTCUT_PRESSED_EVENT, ({ payload }) =>
			markPressed(payload.action),
		);
		return () => {
			void stopListening.then((unlisten) => unlisten());
		};
	}, [markPressed]);
}
