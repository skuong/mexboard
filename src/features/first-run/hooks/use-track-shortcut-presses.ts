import { usePressedShortcutsStore } from '@/features/first-run/stores/pressed-shortcuts-store';
import {
	GLOBAL_SHORTCUT_PRESSED_EVENT,
	type ShortcutPressed,
} from '@/features/hotkey/hooks/use-global-shortcut-status';
import { useWindowEvent } from '@/hooks/use-window-event';

/** Notes each shortcut that reaches Mexboard while the setup is open. Use it once. */
export function useTrackShortcutPresses() {
	const markPressed = usePressedShortcutsStore((state) => state.markPressed);

	useWindowEvent<ShortcutPressed>(GLOBAL_SHORTCUT_PRESSED_EVENT, ({ action }) =>
		markPressed(action),
	);
}
