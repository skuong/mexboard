import { expect, it } from 'vitest';
import { isPointInShape } from './point-in-shape';

const area = { x: 100, y: 100, width: 200, height: 100 };
const nearTheCorner = [285, 190] as const;
const betweenCornerAndMiddle = [265, 175] as const;

it('leaves the corners out of an ellipse and a diamond', () => {
	expect(isPointInShape('rectangle', area, nearTheCorner)).toBe(true);
	expect(isPointInShape('ellipse', area, nearTheCorner)).toBe(false);
	expect(isPointInShape('ellipse', area, betweenCornerAndMiddle)).toBe(true);
	expect(isPointInShape('diamond', area, betweenCornerAndMiddle)).toBe(false);
});
