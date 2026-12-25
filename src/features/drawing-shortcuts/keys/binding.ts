import {
	areHotkeysEqual,
	formatForDisplay,
	type HotkeyChord,
	parseHotkey,
} from '@tanstack/react-hotkeys';

const SPACE_PREFIX = 'Space+';

/** A key as saved: `[KeyD]`, `Shift+[KeyR]`, or `Space+[KeyE]` for one pressed while Space is held. */
export type KeyBinding = string;

export const needsSpace = (binding: KeyBinding) => binding.startsWith(SPACE_PREFIX);

export const chordOf = (binding: KeyBinding) =>
	(needsSpace(binding) ? binding.slice(SPACE_PREFIX.length) : binding) as HotkeyChord;

export const withSpace = (chord: HotkeyChord): KeyBinding => `${SPACE_PREFIX}${chord}`;

const PUNCTUATION_CODES: Record<string, string> = {
	'[': 'BracketLeft',
	']': 'BracketRight',
	'=': 'Equal',
	'-': 'Minus',
};

function codeOfCharacter(character: string) {
	if (/\d/.test(character)) return `Digit${character}`;
	return PUNCTUATION_CODES[character] ?? `Key${character}`;
}

/** `D` and `[KeyD]` are the same key to the person pressing it. */
function byPosition(chord: HotkeyChord): HotkeyChord {
	const character = /(?:^|\+)([A-Z\d[\]=-])$/.exec(chord)?.[1];
	if (!character) return chord;
	return `${chord.slice(0, -1)}[${codeOfCharacter(character)}]` as HotkeyChord;
}

export const isSameKey = (left: KeyBinding, right: KeyBinding) =>
	needsSpace(left) === needsSpace(right) &&
	areHotkeysEqual(byPosition(chordOf(left)), byPosition(chordOf(right)));

const KEY_LABELS = {
	Backquote: '`',
	BracketLeft: '[',
	BracketRight: ']',
	Equal: '=',
	Minus: '-',
};

/** The keycaps to draw, such as `Space` and `E`. */
export function keycapsOf(binding: KeyBinding): string[] {
	const chord = byPosition(chordOf(binding));
	const label = formatForDisplay(chord, { useSymbols: false, keyLabels: KEY_LABELS });
	const keycaps = label.split(/(?<=.)\+(?=.)/);
	return needsSpace(binding) ? ['Space', ...keycaps] : keycaps;
}

/** The place of the binding's last key on the keyboard, such as `KeyE`. */
export const codeOf = (binding: KeyBinding) =>
	parseHotkey(byPosition(chordOf(binding))).code ?? null;

/** What the keys do on their own, with Shift, and while Space is held. */
export type KeyLayer = 'press' | 'shift' | 'space';

/** The layer the binding is in, or null for one with Ctrl or a named key such as F5. */
export function layerOf(binding: KeyBinding): KeyLayer | null {
	if (needsSpace(binding)) return 'space';
	const chord = byPosition(chordOf(binding));
	if (/^\[\w+\]$/.test(chord)) return 'press';
	return /^Shift\+\[\w+\]$/.test(chord) ? 'shift' : null;
}

export const isFunctionKey = (binding: KeyBinding) => /(^|\+)F\d+$/.test(binding);
