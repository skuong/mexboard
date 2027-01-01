import { describe, expect, it } from 'vitest';
import { fitRect, lerpRect, overlaps, overviewRect, screenToScene } from './camera';

describe('camera', () => {
	it('fits a wide slide into a tall window with bars above and below', () => {
		expect(fitRect({ width: 800, height: 800 }, { x: 0, y: 0, width: 1600, height: 900 })).toEqual({
			x: 0,
			y: 175,
			width: 800,
			height: 450,
		});
	});

	it('moves between two rects', () => {
		const from = { x: 0, y: 0, width: 100, height: 100 };
		const to = { x: 100, y: 50, width: 200, height: 100 };
		expect(lerpRect(from, to, 0.5)).toEqual({ x: 50, y: 25, width: 150, height: 100 });
	});

	it('turns a screen point into scene coordinates', () => {
		const screen = { x: 0, y: 175, width: 800, height: 450 };
		const camera = { x: 1000, y: 0, width: 1600, height: 900 };
		expect(screenToScene({ x: 400, y: 400 }, screen, camera)).toEqual({ x: 1800, y: 450 });
	});
});

describe('overviewRect', () => {
	it('frames both slides with a margin, in the shape of the new slide', () => {
		const from = { x: 0, y: 0, width: 1600, height: 900 };
		const to = { x: 1760, y: 0, width: 1600, height: 900 };
		const overview = overviewRect(from, to);
		expect(overview.x).toBeLessThan(0);
		expect(overview.x + overview.width).toBeGreaterThan(3360);
		expect(overview.width / overview.height).toBeCloseTo(16 / 9);
		expect(overview.y + overview.height / 2).toBeCloseTo(450);
	});
});

describe('overlaps', () => {
	const slide = { x: 0, y: 0, width: 1600, height: 900 };

	it('is true for a slide that is partly in view', () => {
		expect(overlaps(slide, { ...slide, x: 1500, y: 800 })).toBe(true);
	});

	it('is false for a slide beside or below the view, even when their edges touch', () => {
		expect(overlaps(slide, { ...slide, x: 1600 })).toBe(false);
		expect(overlaps(slide, { ...slide, y: 900 })).toBe(false);
	});
});
