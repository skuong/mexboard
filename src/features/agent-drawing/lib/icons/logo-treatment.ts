/** How a logo stays readable on both light and dark slides. */
export type LogoTreatment = 'oneInk' | 'keepsColors' | 'onLightTile' | 'onDarkTile';

export type Pixels = { data: ArrayLike<number>; width: number; height: number };

const OPAQUE = 200;
const SEE_THROUGH = 60;
const DARK = 0.2;
const LIGHT = 0.85;
const COLORFUL = 40;
const NEARLY_ALL = 0.97;
const NOTICEABLE = 0.15;

/** Looks at the logo's outer edge, since only the edge can melt into the slide behind it. */
export function chooseLogoTreatment({ data, width, height }: Pixels): LogoTreatment {
	const alphaAt = (x: number, y: number) =>
		x < 0 || y < 0 || x >= width || y >= height ? 0 : (data[(y * width + x) * 4 + 3] ?? 0);
	const isOnEdge = (x: number, y: number) =>
		Math.min(alphaAt(x - 2, y), alphaAt(x + 2, y), alphaAt(x, y - 2), alphaAt(x, y + 2)) <=
		SEE_THROUGH;
	const counts = { ink: 0, darkInk: 0, edge: 0, darkEdge: 0, lightEdge: 0 };

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (alphaAt(x, y) < OPAQUE) continue;
			const tone = toneAt(data, (y * width + x) * 4);
			counts.ink++;
			if (tone === 'dark') counts.darkInk++;
			if (!isOnEdge(x, y)) continue;
			counts.edge++;
			if (tone === 'dark') counts.darkEdge++;
			if (tone === 'light') counts.lightEdge++;
		}
	}

	if (counts.ink > 0 && counts.darkInk / counts.ink > NEARLY_ALL) return 'oneInk';
	const { edge, darkEdge, lightEdge } = counts;
	if (edge === 0 || Math.max(darkEdge, lightEdge) / edge <= NOTICEABLE) return 'keepsColors';
	return darkEdge >= lightEdge ? 'onLightTile' : 'onDarkTile';
}

function toneAt(data: ArrayLike<number>, start: number): 'dark' | 'light' | 'color' {
	const [red = 0, green = 0, blue = 0] = [data[start], data[start + 1], data[start + 2]];
	const brightness = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
	if (brightness > LIGHT) return 'light';
	const isColorful = Math.max(red, green, blue) - Math.min(red, green, blue) > COLORFUL;
	return brightness < DARK && !isColorful ? 'dark' : 'color';
}
