import { describe, expect, it } from 'vitest';
import { pictureFrom } from '../../picture/read-picture';
import { svgNode } from '../../picture/testing/svg-node';
import { THEME_STYLES } from '../../theme/slide-themes';
import { labeledPicture } from './labeled-picture';

const ruler = {
	widthOf: (text: string, fontSize: number) => (text.length * fontSize) / 2,
	wrap: (text: string) => [text],
};
const area = { x: 100, y: 200, width: 1400, height: 600 };
const part = (id: string, x: number, y: number) =>
	svgNode('rect', { id, x, y, width: 40, height: 40, fill: 'accent' });
const picture = pictureFrom(
	svgNode('svg', {}, [part('sun', 0, 0), part('tree', 260, 0), part('pond', 260, 160)]),
);
const labels = ['sun', 'tree', 'pond'].map((id) => ({ part: id, text: id }));
const placed = labeledPicture(picture, labels, area, THEME_STYLES.clean, ruler);

const linesToWords = placed.shapes.flatMap(({ role, item, shape }) =>
	role === 'label' && shape.kind === 'line' ? [{ item, points: shape.points }] : [],
);

describe('labeledPicture', () => {
	it('puts each name on the side where its part is', () => {
		const isOnTheLeft = placed.texts.map(({ rightEdge }) => rightEdge !== undefined);
		expect(isOnTheLeft).toEqual([true, false, false]);
	});

	it('draws each line from the part outward, before its words appear', () => {
		const [sun, tree] = linesToWords.map(({ points }) => points.map(([x]) => x));
		expect(sun?.[0]).toBeGreaterThan(sun?.[1] ?? 0);
		expect(tree?.[0]).toBeLessThan(tree?.[1] ?? 0);
		expect(placed.texts.every(({ isAfterShape }) => isAfterShape)).toBe(true);
	});

	it('keeps the picture and its names inside the slide', () => {
		const edges = placed.texts.map(({ x, text, fontSize, rightEdge }) =>
			rightEdge === undefined ? x + ruler.widthOf(text, fontSize) : rightEdge,
		);
		expect(Math.max(...edges)).toBeLessThanOrEqual(area.x + area.width);
		expect(Math.min(...placed.texts.map(({ y }) => y))).toBeGreaterThanOrEqual(area.y);
	});

	it("paints the picture in the theme's colors", () => {
		const fills = placed.shapes.flatMap(({ role, shape }) =>
			role === 'picture' ? shape.fill : [],
		);
		expect(new Set(fills)).toEqual(new Set([THEME_STYLES.clean.accent]));
	});
});
