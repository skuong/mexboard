const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function contrastBetween(one: string, other: string): number | null {
	const [first, second] = [brightnessOf(one), brightnessOf(other)];
	if (first === null || second === null) return null;
	return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function mostReadableOn(background: string, colors: readonly string[]): string | undefined {
	const contrastOf = (color: string) => contrastBetween(color, background) ?? 0;
	return [...colors].sort((a, b) => contrastOf(b) - contrastOf(a))[0];
}

function brightnessOf(color: string): number | null {
	const digits = HEX_COLOR.exec(color)?.[1];
	if (!digits) return null;
	const pairs =
		digits.length === 3 ? [...digits].map((digit) => digit + digit) : digits.match(/../g);
	const [red = 0, green = 0, blue = 0] = (pairs ?? []).map((pair) =>
		linear(parseInt(pair, 16) / 255),
	);
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const linear = (channel: number) =>
	channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
