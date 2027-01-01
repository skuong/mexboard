import type { OutlineComparison_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { joinParts, type PlacedParts } from '../placed-parts';
import { comparedSide } from './compared-side';

const GAP = 40;
const LARGEST_SCALE = 1;
const SMALLEST_SCALE = 0.6;

export function comparison(
	{ sides, highlight }: OutlineComparison_Serialize,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const width = (area.width - GAP * (sides.length - 1)) / sides.length;
	const placeSides = (scale: number) =>
		sides.map((side, item) => {
			const sideArea = { ...area, x: area.x + item * (width + GAP), width };
			const isHighlighted = side.title === highlight;
			return comparedSide({ side, item, isHighlighted, scale }, sideArea, theme, ruler);
		});
	for (let scale = LARGEST_SCALE; ; scale -= 0.05) {
		const placed = placeSides(scale);
		const fits = placed.every(({ height }) => height <= area.height);
		if (fits || scale <= SMALLEST_SCALE) return joinParts(...placed.map(({ parts }) => parts));
	}
}
