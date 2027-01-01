import type { EffectTiming } from './entrance-effects';

const DRAWING_MARGIN = '48px';

export function playWipeIn(layer: HTMLElement, { durationMs, delayMs, easing }: EffectTiming) {
	const drawing = [...layer.childNodes];
	const slidingWindow = layer.ownerDocument.createElement('div');
	const stillDrawing = layer.ownerDocument.createElement('div');
	Object.assign(slidingWindow.style, {
		position: 'absolute',
		inset: `-${DRAWING_MARGIN}`,
		overflow: 'hidden',
	});
	Object.assign(stillDrawing.style, { position: 'absolute', inset: DRAWING_MARGIN });
	stillDrawing.append(...drawing);
	slidingWindow.append(stillDrawing);
	layer.append(slidingWindow);

	const timing = { duration: durationMs, delay: delayMs, easing, fill: 'backwards' } as const;
	const opening = slidingWindow.animate(
		[{ transform: 'translateX(-100%)' }, { transform: 'translateX(0)' }],
		timing,
	);
	stillDrawing.animate(
		[
			{ transform: `translateX(calc(100% + 2 * ${DRAWING_MARGIN}))` },
			{ transform: 'translateX(0)' },
		],
		timing,
	);
	const putDrawingBack = () => slidingWindow.replaceWith(...drawing);
	opening.finished.then(putDrawingBack, putDrawingBack);
}
