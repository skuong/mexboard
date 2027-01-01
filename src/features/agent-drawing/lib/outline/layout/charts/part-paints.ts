import type { ThemeStyle } from '../../theme/slide-themes';
import type { ShapePaint } from '../slide-shape';

const ACCENT_OPACITIES = [1, 0.65, 0.4];

export function partPaints(
	areHighlighted: readonly boolean[],
	{ accent, partColors, isDrawnByHand }: ThemeStyle,
): ShapePaint[] {
	let highlightedBefore = 0;
	let othersBefore = 0;
	return areHighlighted.map((isHighlighted) => {
		if (isHighlighted) {
			const opacity = ACCENT_OPACITIES[highlightedBefore++ % ACCENT_OPACITIES.length];
			return { fill: accent, opacity, isDrawnByHand };
		}
		return { fill: partColors[othersBefore++ % partColors.length], isDrawnByHand };
	});
}
