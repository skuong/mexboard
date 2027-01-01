import { isBoxKind } from '../../outline/free-drawing/shape-kinds';
import { SPACE_FOR_WORDS } from '../../outline/free-drawing/space-for-words';
import type { DrawnSlide, SlideProblem } from '../drawn-slide';
import { type DrawnText, usualWidthOfWords } from '../drawn-text';
import type { PlacedShape } from '../placed-shape';
import { quoteWords } from '../quote-words';

export function textPastShapeProblems({ texts, placedShapes }: DrawnSlide): SlideProblem[] {
	const shapeById = new Map(placedShapes.map((shape) => [shape.id, shape]));
	const labelsPastShape = texts.filter((label) => {
		const shapeAround = label.boxId ? shapeById.get(label.boxId) : undefined;
		return label.role === 'drawn' && shapeAround && !fitsInside(label, shapeAround);
	});
	if (labelsPastShape.length === 0) return [];
	return [
		{
			rule: 'textPastShape',
			advice: `${labelsPastShape.map(quoteWords).join(', ')} doesn't fit inside its shape. Use fewer words, a larger shape or a smaller fontSize.`,
		},
	];
}

function fitsInside(label: DrawnText, { type, edges }: PlacedShape): boolean {
	const shareForWords = isBoxKind(type) ? SPACE_FOR_WORDS[type] : 1;
	const widthForWords = (edges.right - edges.left) * shareForWords;
	const heightForWords = (edges.bottom - edges.top) * shareForWords;
	return usualWidthOfWords(label) <= widthForWords && label.bottom - label.top <= heightForWords;
}
