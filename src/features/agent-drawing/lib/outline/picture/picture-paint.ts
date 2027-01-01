import type { ShapePaint } from '../layout/slide-shape';
import { PictureProblem } from './picture-problem';
import type { SvgNode } from './svg-tree';

const PAINT_ATTRIBUTES = ['fill', 'stroke', 'stroke-width', 'opacity'] as const;
const NO_PAINT = ['none', 'transparent'];
const DEFAULT_PAINT = 'ink';

export type InheritedPaint = Partial<Record<(typeof PAINT_ATTRIBUTES)[number], string>>;

export function inheritPaint(inherited: InheritedPaint, { attributes }: SvgNode): InheritedPaint {
	const own = PAINT_ATTRIBUTES.flatMap((name) =>
		attributes[name] === undefined ? [] : [[name, attributes[name]]],
	);
	return { ...inherited, ...Object.fromEntries(own) };
}

export function pictureStyle(paint: InheritedPaint, scale: number): ShapePaint {
	const stroke = colorOf(paint.stroke);
	const fill = paint.fill === undefined && !stroke ? DEFAULT_PAINT : colorOf(paint.fill);
	const strokeWidth = Number.parseFloat(paint['stroke-width'] ?? '');
	const opacity = Number.parseFloat(paint.opacity ?? '');
	return {
		fill,
		stroke,
		...(strokeWidth > 0 && { lineWidth: strokeWidth * scale }),
		...(opacity >= 0 && { opacity: Math.min(1, opacity) }),
	};
}

function colorOf(value: string | undefined): string | undefined {
	if (!value || NO_PAINT.includes(value)) return undefined;
	if (value.startsWith('url(')) {
		throw new PictureProblem(
			'the picture uses a gradient or pattern. Use plain colors, such as accent or soft.',
		);
	}
	return value === 'currentColor' ? DEFAULT_PAINT : value;
}
