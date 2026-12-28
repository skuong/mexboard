import type { SvgShape } from './svg-shapes';

/** An SVG line, polyline, polygon or path as path data. */
export function outlinePath(tag: string, attributes: SvgShape['attributes']): string {
	if (tag === 'line') {
		return `M${attributes.x1} ${attributes.y1}L${attributes.x2} ${attributes.y2}`;
	}
	if (tag === 'polyline') return `M${attributes.points}`;
	if (tag === 'polygon') return `M${attributes.points}Z`;
	return attributes.d ?? '';
}

export function roundedRectanglePath(
	x: number,
	y: number,
	width: number,
	height: number,
	askedRadius: number,
): string {
	const r = Math.min(askedRadius, width / 2, height / 2);
	const [flatWidth, flatHeight] = [width - 2 * r, height - 2 * r];
	const corner = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`;
	return [
		`M${x + r} ${y}h${flatWidth}${corner(r, r)}`,
		`v${flatHeight}${corner(-r, r)}`,
		`h${-flatWidth}${corner(-r, -r)}`,
		`v${-flatHeight}${corner(r, -r)}`,
	].join('');
}
