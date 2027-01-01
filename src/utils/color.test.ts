import { describe, expect, it } from 'vitest';
import { convertColor } from './color';

describe('convertColor', () => {
	it.each([
		['hex', '#ff0000'],
		['hex-no-hash', 'ff0000'],
		['rgb', 'rgb(255, 0, 0)'],
		['hsl', 'hsl(0, 100%, 50%)'],
		['hwb', 'hwb(0 0% 0%)'],
		['oklch', 'oklch(62.80% 0.2577 29.23)'],
	])('writes red as %s', (format, expected) => {
		expect(convertColor('#f00', format)).toBe(expected);
	});

	it.each([
		['#0000ff', 'oklch(45.20% 0.3132 264.05)'],
		['#00ff00', 'oklch(86.64% 0.2948 142.50)'],
		['#ffffff', 'oklch(100.00% 0.0000'],
	])('gives the OKLCH that browsers show as %s', (hex, expected) => {
		expect(convertColor(hex, 'oklch')).toContain(expected);
	});

	it('gives nothing for text that is no color', () => {
		expect(convertColor('hello', 'hex')).toBeNull();
	});
});
