import { describe, expect, it } from 'vitest';
import { applyDarkTheme, undoDarkTheme } from './dark-theme-pixels';

type Color = [red: number, green: number, blue: number];

function recolored(color: Color, alpha = 255) {
	const pixels = new Uint8ClampedArray([...color, alpha]);
	undoDarkTheme(pixels);
	return pixels;
}

/** The CSS filter `invert(93%) hue-rotate(180deg)`, step by step. */
function shownInDarkTheme([red, green, blue]: ArrayLike<number> & Iterable<number>) {
	const inverted = [red, green, blue].map((channel) => 0.93 * 255 - 0.86 * channel);
	const luminance = 0.213 * inverted[0] + 0.715 * inverted[1] + 0.072 * inverted[2];
	return inverted.map((channel) => Math.min(255, Math.max(0, 2 * luminance - channel)));
}

function expectColor(shown: number[], expected: Color) {
	shown.forEach((channel, index) => {
		expect(Math.abs(channel - expected[index])).toBeLessThanOrEqual(1);
	});
}

describe('applyDarkTheme', () => {
	it.each<[string, Color]>([
		['white', [255, 255, 255]],
		['a light fill', [255, 201, 201]],
		['a blue stroke', [25, 113, 194]],
		['a yellow whose blue goes out of range', [241, 196, 15]],
	])('changes %s as the CSS filter does', (_name, color) => {
		const pixels = new Uint8ClampedArray([...color, 255]);
		applyDarkTheme(pixels);
		expectColor(shownInDarkTheme(color), [pixels[0], pixels[1], pixels[2]]);
	});
});

describe('undoDarkTheme', () => {
	it.each<[string, Color]>([
		['dark window', [18, 18, 18]],
		['gray', [128, 128, 128]],
		['light text', [230, 230, 230]],
		['blue', [41, 128, 185]],
	])('shows a %s in its own color', (_name, color) => {
		expectColor(shownInDarkTheme(recolored(color)), color);
	});

	it('shows black and white as the darkest and lightest the theme has', () => {
		expectColor(shownInDarkTheme(recolored([0, 0, 0])), [18, 18, 18]);
		expectColor(shownInDarkTheme(recolored([255, 255, 255])), [237, 237, 237]);
	});

	it('leaves transparency alone', () => {
		expect(recolored([200, 40, 40], 90)[3]).toBe(90);
	});
});
