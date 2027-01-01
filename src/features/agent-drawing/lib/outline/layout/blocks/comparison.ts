import type { OutlineComparison_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { joinParts, type PlacedParts } from '../placed-parts';
import { comparedSide, valueSizeThatFits } from './compared-side';

const GAP = 40;
const ROOM_UNDER_POINTS = 40;
const LARGEST_SCALE = 1;
const SMALLEST_SCALE = 0.6;

export function comparison(
	{ sides, highlight }: OutlineComparison_Serialize,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const width = (area.width - GAP * (sides.length - 1)) / sides.length;
	const largestValueSize = valueSizeThatFits(sides, width, theme, ruler);
	const placeSides = (scale: number, height: number) =>
		sides.map((side, item) => {
			const sideArea = { x: area.x + item * (width + GAP), y: area.y, width, height };
			const isHighlighted = side.title === highlight;
			const toPlace = { side, item, isHighlighted, scale, largestValueSize };
			return comparedSide(toPlace, sideArea, theme, ruler);
		});
	const heightNeededAt = (scale: number) =>
		Math.max(...placeSides(scale, area.height).map(({ height }) => height));
	let scale = LARGEST_SCALE;
	while (heightNeededAt(scale) > area.height && scale > SMALLEST_SCALE) scale -= 0.05;
	const cardHeight = Math.min(area.height, heightNeededAt(scale) + ROOM_UNDER_POINTS);
	return joinParts(...placeSides(scale, cardHeight).map(({ parts }) => parts));
}
