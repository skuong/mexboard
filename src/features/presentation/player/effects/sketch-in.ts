import type { EffectTiming } from './entrance-effects';

const DRAW_SHARE = 0.7;
const LINE_SHARE = 0.4;

export function playSketchIn(layer: HTMLElement, { durationMs, delayMs, easing }: EffectTiming) {
	const shapes = [...layer.querySelectorAll<SVGGraphicsElement>('path, text, use, image')];
	const lines = shapes.filter(isLine);
	const rest = shapes.filter((shape) => !isLine(shape));
	const drawMs = durationMs * DRAW_SHARE;
	const lengths = lines.map((line) => line.getTotalLength());
	const eachLineMs = lines.length === 1 ? drawMs : drawMs * LINE_SHARE;

	lines.forEach((line, index) => {
		const length = lengths[index];
		const start = lines.length > 1 ? (index / (lines.length - 1)) * (drawMs - eachLineMs) : 0;
		line.animate(
			[
				{ strokeDasharray: `${length} ${length}`, strokeDashoffset: length },
				{ strokeDasharray: `${length} ${length}`, strokeDashoffset: 0 },
			],
			{ duration: eachLineMs, delay: delayMs + start, easing, fill: 'backwards' },
		);
	});

	const fadeDelay = delayMs + (lines.length > 0 ? drawMs : 0);
	for (const shape of rest) {
		shape.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: Math.max(durationMs - drawMs, 150),
			delay: fadeDelay,
			easing,
			fill: 'backwards',
		});
	}
}

function isLine(shape: SVGGraphicsElement): shape is SVGPathElement {
	if (!(shape instanceof SVGPathElement)) return false;
	const stroke = shape.getAttribute('stroke');
	const fill = shape.getAttribute('fill');
	return !!stroke && stroke !== 'none' && fill === 'none';
}
