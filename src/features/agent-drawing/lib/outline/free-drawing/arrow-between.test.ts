import { describe, expect, it } from 'vitest';
import type { SlidePoint } from '../layout/slide-shape';
import { type ArrowTarget, arrowPoints } from './arrow-between';

const app: ArrowTarget = { kind: 'rectangle', area: { x: 0, y: 100, width: 200, height: 100 } };
const database: ArrowTarget = { kind: 'ellipse', area: { x: 600, y: 50, width: 200, height: 200 } };

const rounded = (points: readonly SlidePoint[]) =>
	points.map(([x, y]) => [Math.round(x), Math.round(y)]);

describe('arrowPoints', () => {
	it('runs from edge to edge, with a small gap before each shape', () => {
		const points = arrowPoints({ from: app, to: database, points: [] });
		expect(rounded(points)).toEqual([
			[210, 150],
			[590, 150],
		]);
	});

	it('stays level between shapes that share a height but not a middle', () => {
		const low: ArrowTarget = {
			kind: 'rectangle',
			area: { x: 600, y: 120, width: 200, height: 300 },
		};
		const [start, end] = arrowPoints({ from: app, to: low, points: [] });
		expect(start?.[1]).toBe(160);
		expect(end?.[1]).toBe(160);
	});

	it('stops at the slanted side of a diamond', () => {
		const diamond: ArrowTarget = { ...database, kind: 'diamond' };
		const points = arrowPoints({ to: diamond, points: [[600, 50]] });
		const [x = 0, y = 0] = points.at(-1) ?? [];
		expect(Math.abs(x - 700) / 100 + Math.abs(y - 150) / 100).toBeGreaterThan(1);
	});

	it('goes through the points in between, and keeps an end that no shape holds', () => {
		const points = arrowPoints({
			from: app,
			points: [
				[100, 500],
				[900, 500],
			],
		});
		expect(rounded(points)).toEqual([
			[100, 210],
			[100, 500],
			[900, 500],
		]);
	});
});
