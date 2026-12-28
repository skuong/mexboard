export type SvgShape = { tag: string; attributes: Readonly<Record<string, string>> };

/** The shapes of a flat SVG, which every Lucide icon is. */
export function readSvgShapes(svg: string): SvgShape[] {
	const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
	return Array.from(root.children, (shape) => ({
		tag: shape.tagName,
		attributes: Object.fromEntries(
			Array.from(shape.attributes, ({ name, value }) => [name, value]),
		),
	}));
}
