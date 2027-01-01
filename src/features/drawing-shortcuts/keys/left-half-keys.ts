export type KeyboardKey = {
	code: string;
	cap: string;
};

const letters = (row: string): KeyboardKey[] =>
	[...row].map((letter) => ({ code: `Key${letter}`, cap: letter }));
const digits = (row: string): KeyboardKey[] =>
	[...row].map((digit) => ({ code: `Digit${digit}`, cap: digit }));

export const LEFT_HALF_ROWS: KeyboardKey[][] = [
	[{ code: 'Backquote', cap: '`' }, ...digits('12345')],
	letters('QWERT'),
	letters('ASDFG'),
	letters('ZXCVB'),
];

export const HOME_CODES = new Set(['KeyA', 'KeyS', 'KeyD', 'KeyF']);
