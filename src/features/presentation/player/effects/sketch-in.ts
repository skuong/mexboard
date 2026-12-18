import type { EffectTiming } from './entrance-effects';

/** Share of the duration spent drawing lines; fills and text fade in over the rest. */
const DRAW_SHARE = 0.7;
/** Share of the drawing time each line takes when there are several, so they overlap. */
const LINE_SHARE = 0.4;

/**
 * Draws a layer's lines stroke by stroke, as if sketched by hand, then fades
 * in what can't be drawn as a line: fills, text and pictures.
 */
export function playSketchIn(layer: HTMLElement, { durationMs, delayMs }: EffectTiming) {
	const shapes = [...layer.querySelectorAll<SVGGraphicsElement>('path, text, use, image')];
	const lines = shapes.filter(isLine);
	const rest = shapes.filter((shape) => !isLine(shape));
	const drawMs = durationMs * DRAW_SHARE;
	const eachLineMs = lines.length === 1 ? drawMs : drawMs * LINE_SHARE;

	lines.forEach((line, index) => {
		const length = line.getTotalLength();
		const start = lines.length > 1 ? (index / (lines.length - 1)) * (drawMs - eachLineMs) : 0;
		line.animate(
			[
				{ strokeDasharray: `${length} ${length}`, strokeDashoffset: length },
				{ strokeDasharray: `${length} ${length}`, strokeDashoffset: 0 },
			],
			{ duration: eachLineMs, delay: delayMs + start, easing: 'ease-in-out', fill: 'backwards' },
		);
	});

	const fadeDelay = delayMs + (lines.length > 0 ? drawMs : 0);
	for (const shape of rest) {
		shape.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: Math.max(durationMs - drawMs, 150),
			delay: fadeDelay,
			fill: 'backwards',
		});
	}
}

/** A path drawn only as a stroke, which can be traced from start to end. */
function isLine(shape: SVGGraphicsElement): shape is SVGPathElement {
	if (!(shape instanceof SVGPathElement)) return false;
	const stroke = shape.getAttribute('stroke');
	const fill = shape.getAttribute('fill');
	return !!stroke && stroke !== 'none' && fill === 'none';
}
