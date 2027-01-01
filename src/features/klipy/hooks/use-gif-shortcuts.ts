import { detectPlatform, type HotkeyChord, useHotkeys, useKeyHold } from '@tanstack/react-hotkeys';
import type { Gif } from '@/bindings';

export const SHORTCUT_COUNT = 9;

const MOD_KEY = detectPlatform() === 'mac' ? 'Meta' : 'Control';

const SHORTCUT_NUMBERS = Array.from({ length: SHORTCUT_COUNT }, (_, index) => index + 1);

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
