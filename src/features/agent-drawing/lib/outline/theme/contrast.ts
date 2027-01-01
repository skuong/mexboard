const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const AMBIENT_LIGHT = 0.05;

export function contrastBetween(firstColor: string, secondColor: string): number | null {
	const luminances = [relativeLuminanceOf(firstColor), relativeLuminanceOf(secondColor)];
	const [darkest, brightest] = luminances.sort((a, b) => (a ?? 0) - (b ?? 0));
	if (darkest == null || brightest == null) return null;
	return (brightest + AMBIENT_LIGHT) / (darkest + AMBIENT_LIGHT);
}

export function mostReadableOn(background: string, colors: readonly string[]): string | undefined {
	const contrastOf = (color: string) => contrastBetween(color, background) ?? 0;
	return [...colors].sort((a, b) => contrastOf(b) - contrastOf(a))[0];
}

function relativeLuminanceOf(color: string): number | null {
	const digits = HEX_COLOR.exec(color)?.[1];
	if (!digits) return null;
	const channelDigits =
		digits.length === 3 ? [...digits].map((digit) => digit + digit) : digits.match(/../g);
	const [red = 0, green = 0, blue = 0] = (channelDigits ?? []).map((twoDigits) =>
		lightOfChannel(parseInt(twoDigits, 16) / 255),
	);
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const lightOfChannel = (channel: number) =>
	channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
