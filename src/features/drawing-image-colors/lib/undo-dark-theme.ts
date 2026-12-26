import { DARK_THEME_INVERSION } from '@/features/presentation/player/lib/dark-theme-filter';

const WHITE = 255;
const CONTRAST_LEFT_BY_DARK_THEME = 2 * DARK_THEME_INVERSION - 1;

/**
 * Changes RGBA pixels in place so that the dark theme's filter turns them back
 * into the colors they had. Near-black and near-white come back slightly
 * softened, because the filter can't produce anything darker or lighter.
 */
export function undoDarkTheme(pixels: Uint8ClampedArray) {
	for (let at = 0; at < pixels.length; at += 4) {
		const red = pixels[at];
		const green = pixels[at + 1];
		const blue = pixels[at + 2];
		const luminance = 0.213 * red + 0.715 * green + 0.072 * blue;
		pixels[at] = uninvert(turnHueHalfway(red, luminance));
		pixels[at + 1] = uninvert(turnHueHalfway(green, luminance));
		pixels[at + 2] = uninvert(turnHueHalfway(blue, luminance));
	}
}

/** CSS `hue-rotate(180deg)` for one channel. It is its own inverse. */
function turnHueHalfway(channel: number, luminance: number) {
	return 2 * luminance - channel;
}

function uninvert(channel: number) {
	return (DARK_THEME_INVERSION * WHITE - channel) / CONTRAST_LEFT_BY_DARK_THEME;
}
