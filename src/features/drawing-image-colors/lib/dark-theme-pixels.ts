import { DARK_THEME_INVERSION } from '@/features/presentation/player/lib/dark-theme-filter';

const WHITE = 255;
const CONTRAST_LEFT_BY_DARK_THEME = 2 * DARK_THEME_INVERSION - 1;

export function applyDarkTheme(pixels: Uint8ClampedArray) {
	turnHueHalfway(pixels, {
		scale: -CONTRAST_LEFT_BY_DARK_THEME,
		offset: DARK_THEME_INVERSION * WHITE,
	});
}

export function undoDarkTheme(pixels: Uint8ClampedArray) {
	turnHueHalfway(pixels, {
		scale: -1 / CONTRAST_LEFT_BY_DARK_THEME,
		offset: (DARK_THEME_INVERSION * WHITE) / CONTRAST_LEFT_BY_DARK_THEME,
	});
}

function turnHueHalfway(
	pixels: Uint8ClampedArray,
	{ scale, offset }: { scale: number; offset: number },
) {
	for (let at = 0; at < pixels.length; at += 4) {
		const red = pixels[at];
		const green = pixels[at + 1];
		const blue = pixels[at + 2];
		const twiceLuminance = 2 * (0.213 * red + 0.715 * green + 0.072 * blue);
		pixels[at] = offset + scale * (twiceLuminance - red);
		pixels[at + 1] = offset + scale * (twiceLuminance - green);
		pixels[at + 2] = offset + scale * (twiceLuminance - blue);
	}
}
