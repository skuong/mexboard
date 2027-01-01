import { isTyping } from './press-target';

const US_DIGITS_WITH_SHIFT = ')!@#$%^&*(';

function usCharacter({ code, shiftKey }: KeyboardEvent): string | null {
	if (code === 'Space') return ' ';
	const letter = /^Key([A-Z])$/.exec(code)?.[1];
	if (letter) return shiftKey ? letter : letter.toLowerCase();
	const digit = /^Digit(\d)$/.exec(code)?.[1];
	if (digit) return shiftKey ? US_DIGITS_WITH_SHIFT[Number(digit)] : digit;
	return null;
}

const isLatinOrNamedKey = (key: string) => /^[\x20-\x7e]+$/.test(key);

const isClipboardKey = (event: KeyboardEvent) =>
	(event.ctrlKey || event.metaKey) && ['KeyC', 'KeyX', 'KeyV'].includes(event.code);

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
