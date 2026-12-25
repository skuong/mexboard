export type KeyboardKey = {
	code: string;
	/** What is printed on the key. */
	cap: string;
};

const letters = (row: string): KeyboardKey[] =>
	[...row].map((letter) => ({ code: `Key${letter}`, cap: letter }));
const digits = (row: string): KeyboardKey[] =>
	[...row].map((digit) => ({ code: `Digit${digit}`, cap: digit }));

/** The left half of the keyboard, as the hand rests on it. */
export const LEFT_HALF_ROWS: KeyboardKey[][] = [
	[{ code: 'Backquote', cap: '`' }, ...digits('12345')],
	letters('QWERT'),
	letters('ASDFG'),
	letters('ZXCVB'),
];

/** The four keys the fingers rest on. */
export const HOME_CODES = new Set(['KeyA', 'KeyS', 'KeyD', 'KeyF']);
