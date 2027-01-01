import { expect, it } from 'vitest';
import { latinCharacterFor } from './latin-key';

it.each([
	['ក', 'KeyK', 'k'],
	['១', 'Digit1', '1'],
	['\u200B', 'Space', ' '],
])('reads the Khmer key %s as Latin', (key, code, latin) => {
	expect(latinCharacterFor({ key, code })).toBe(latin);
});

it.each([
	['k', 'KeyK'],
	['Enter', 'Enter'],
	['។', 'Period'],
])('leaves %s alone', (key, code) => {
	expect(latinCharacterFor({ key, code })).toBeNull();
});
