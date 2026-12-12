import { useEffect, useRef, useState } from 'react';
import type { Gif } from '@/bindings';

/** Ctrl+1 to Ctrl+9 paste the first nine GIFs. */
export const SHORTCUT_COUNT = 9;

const isMac = typeof navigator !== 'undefined' && /Macintosh|Mac OS X/i.test(navigator.userAgent);
const MODIFIER_KEY = isMac ? 'Meta' : 'Control';

const isModifierPressed = (event: KeyboardEvent) => (isMac ? event.metaKey : event.ctrlKey);

/**
 * Ctrl+1 to Ctrl+9 (Cmd on macOS) paste the first nine GIFs. While the
 * modifier is held, the grid shows each GIF's number.
 */
export function useGifShortcuts(gifs: Gif[], onPick: (gif: Gif) => void) {
	const [isModifierHeld, setIsModifierHeld] = useState(false);

	// Read in the key handler without re-adding listeners on every new page or render.
	const latest = useRef({ gifs, onPick });
	latest.current = { gifs, onPick };

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === MODIFIER_KEY) {
				setIsModifierHeld(true);
				return;
			}
			if (!isModifierPressed(event) || event.altKey || event.shiftKey) return;

			const number = Number(event.key);
			if (!Number.isInteger(number) || number < 1 || number > SHORTCUT_COUNT) return;
			const gif = latest.current.gifs[number - 1];
			if (!gif) return;

			event.preventDefault();
			latest.current.onPick(gif);
		};
		const handleKeyUp = (event: KeyboardEvent) => {
			if (event.key === MODIFIER_KEY) setIsModifierHeld(false);
		};
		const handleBlur = () => setIsModifierHeld(false);

		window.addEventListener('keydown', handleKeyDown);
		window.addEventListener('keyup', handleKeyUp);
		window.addEventListener('blur', handleBlur);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
			window.removeEventListener('keyup', handleKeyUp);
			window.removeEventListener('blur', handleBlur);
		};
	}, []);

	return { showShortcutNumbers: isModifierHeld };
}
