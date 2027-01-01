import { expect, it } from 'vitest';
import { numberWithUnit } from './number-with-unit';

it('writes a currency sign before the number and other units after it', () => {
	expect(numberWithUnit(18400, '$')).toBe('$18,400');
	expect(numberWithUnit(42, '%')).toBe('42%');
	expect(numberWithUnit(1.256, ' ms')).toBe('1.26 ms');
	expect(numberWithUnit(7, null)).toBe('7');
});
