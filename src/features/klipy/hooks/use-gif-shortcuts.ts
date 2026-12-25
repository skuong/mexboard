import { detectPlatform, type HotkeyChord, useHotkeys, useKeyHold } from '@tanstack/react-hotkeys';
import type { Gif } from '@/bindings';

/** Ctrl+1 to Ctrl+9 paste the first nine GIFs. */
export const SHORTCUT_COUNT = 9;

/** The key that `Mod` stands for: Command on macOS, Control elsewhere. */
const MOD_KEY = detectPlatform() === 'mac' ? 'Meta' : 'Control';

const SHORTCUT_NUMBERS = Array.from({ length: SHORTCUT_COUNT }, (_, index) => index + 1);

/**
 * Ctrl+1 to Ctrl+9 (Cmd on macOS) paste the first nine GIFs. While the
 * modifier is held, the grid shows each GIF's number.
 */
export function useGifShortcuts(gifs: Gif[], onPick: (gif: Gif) => void) {
	const isModHeld = useKeyHold(MOD_KEY);

	useHotkeys(
		SHORTCUT_NUMBERS.map((number) => ({
			hotkey: `Mod+${number}` as HotkeyChord,
			callback: () => {
				const gif = gifs[number - 1];
				if (gif) onPick(gif);
			},
		})),
	);

	return { showShortcutNumbers: isModHeld && gifs.length > 0 };
}
