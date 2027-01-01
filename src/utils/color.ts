import { colord, extend } from 'colord';
import hwbPlugin from 'colord/plugins/hwb';

extend([hwbPlugin]);

function linearize(channel: number): number {
	return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

type Triple = [number, number, number];

function linearRgbToLms([r, g, b]: Triple): Triple {
	return [
		0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
		0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
		0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
	];
}

function lmsToOklab(lms: Triple): Triple {
	const [l, m, s] = lms.map(Math.cbrt);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	];
}

function oklabToOklch([lightness, a, b]: Triple): Triple {
	const hue = (Math.atan2(b, a) * 180) / Math.PI;
	return [lightness, Math.hypot(a, b), hue < 0 ? hue + 360 : hue];
}

function toOklch(r: number, g: number, b: number): Triple {
	const linearRgb: Triple = [linearize(r / 255), linearize(g / 255), linearize(b / 255)];
	return oklabToOklch(lmsToOklab(linearRgbToLms(linearRgb)));
}

export const COLOR_FORMATS = [
	{ format: 'hex', label: 'HEX' },
	{ format: 'hex-no-hash', label: 'HEX (no #)' },
	{ format: 'rgb', label: 'RGB' },
	{ format: 'hsl', label: 'HSL' },
	{ format: 'hwb', label: 'HWB' },
	{ format: 'oklch', label: 'OKLCH' },
] as const;

export function convertColor(text: string, format: string): string | null {
	const c = colord(text);
	if (!c.isValid()) return null;

	switch (format) {
		case 'hex':
			return c.toHex();
		case 'hex-no-hash':
			return c.toHex().replace(/^#/, '');
		case 'rgb':
			return c.toRgbString();
		case 'hsl':
			return c.toHslString();
		case 'hwb': {
			const { h, w, b } = c.toHwb();
			return `hwb(${Math.round(h)} ${Math.round(w)}% ${Math.round(b)}%)`;
		}
		case 'oklch': {
			const { r, g, b } = c.toRgb();
			const [lightness, chroma, hue] = toOklch(r, g, b);
			return `oklch(${(lightness * 100).toFixed(2)}% ${chroma.toFixed(4)} ${hue.toFixed(2)})`;
		}
		default:
			return null;
	}
}
