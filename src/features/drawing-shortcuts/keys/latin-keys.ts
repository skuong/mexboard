import { isTyping } from './press-target';

const US_DIGITS_WITH_SHIFT = ')!@#$%^&*(';

/** What this place on the keyboard types on a US keyboard, or null for other keys. */
function usCharacter({ code, shiftKey }: KeyboardEvent): string | null {
	if (code === 'Space') return ' ';
	const letter = /^Key([A-Z])$/.exec(code)?.[1];
	if (letter) return shiftKey ? letter : letter.toLowerCase();
	const digit = /^Digit(\d)$/.exec(code)?.[1];
	if (digit) return shiftKey ? US_DIGITS_WITH_SHIFT[Number(digit)] : digit;
	return null;
}

const isLatinOrNamedKey = (key: string) => /^[\x20-\x7e]+$/.test(key);

/** Copy, cut and paste only work on the person's own press, not on one sent by script. */
const isClipboardKey = (event: KeyboardEvent) =>
	(event.ctrlKey || event.metaKey) && ['KeyC', 'KeyX', 'KeyV'].includes(event.code);

/**
 * Excalidraw knows its keys by what they type, so on a Khmer keyboard most do
 * nothing. This sends such a press again as a US keyboard would, and returns
 * whether it did.
 */
export function resendAsLatin(event: KeyboardEvent): boolean {
	if (!event.isTrusted || event.isComposing || isLatinOrNamedKey(event.key)) return false;
	if (isTyping(event.target) || isClipboardKey(event)) return false;
	const key = usCharacter(event);
	if (!key) return false;

	event.preventDefault();
	event.stopImmediatePropagation();
	const { code, shiftKey, ctrlKey, altKey, metaKey, repeat } = event;
	const modifiers = { shiftKey, ctrlKey, altKey, metaKey };
	event.target?.dispatchEvent(
		new KeyboardEvent(event.type, {
			key,
			code,
			repeat,
			...modifiers,
			bubbles: true,
			cancelable: true,
		}),
	);
	return true;
}
