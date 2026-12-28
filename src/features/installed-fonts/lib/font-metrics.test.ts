import { expect, it } from 'vitest';
import { excalidrawMetrics } from './font-metrics';

it('keeps the height a font declares when its letters fit in it', () => {
	const metrics = excalidrawMetrics({ ascent: 1, descent: 0.5, inkAbove: 0.9, inkBelow: 0.4 });
	expect(metrics.lineHeight).toBe(1.5);
	expect(metrics.descender).toBeCloseTo(-0.5);
});

it('makes room above and below for marks taller than the font declares', () => {
	const metrics = excalidrawMetrics({ ascent: 0.9, descent: 0.3, inkAbove: 0.95, inkBelow: 0.5 });
	expect(metrics.lineHeight).toBeCloseTo(1.6);
	expect(metrics.ascender).toBeGreaterThanOrEqual(0.95);
	expect(-metrics.descender).toBeGreaterThanOrEqual(0.5);
});

it('is never tighter than the lines Excalidraw draws', () => {
	expect(
		excalidrawMetrics({ ascent: 0.8, descent: 0.2, inkAbove: 0.7, inkBelow: 0.1 }).lineHeight,
	).toBe(1.25);
});
