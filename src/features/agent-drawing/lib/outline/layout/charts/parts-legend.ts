import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, noParts, type PlacedParts, placeText } from '../placed-parts';
import type { ShapePaint } from '../slide-shape';

const NUMBER_SIZE = 46;
const LABEL_SIZE = 32;
const TALLEST_ROW = 130;
const SWATCH_SIZE = 30;
const GAP_AFTER_SWATCH = 24;

type LegendPart = { label: string; number: string; numberColor: string; paint: ShapePaint };

export function partsLegend(
	parts: readonly LegendPart[],
	area: SceneRect,
	{ numberFont, bodyFont }: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const rowHeight = Math.min(TALLEST_ROW, area.height / parts.length);
	const firstRowTop = area.y + (area.height - rowHeight * parts.length) / 2;
	const textLeft = area.x + SWATCH_SIZE + GAP_AFTER_SWATCH;
	const legend = noParts();
	parts.forEach(({ label, number, numberColor, paint }, item) => {
		const inChart = { item, group: 'chart' };
		const top = firstRowTop + rowHeight * item;
		const numberHeight = heightOf([number], NUMBER_SIZE, numberFont);
		const swatchTop = top + (numberHeight - SWATCH_SIZE) / 2;
		const swatch = { x: area.x, y: swatchTop, width: SWATCH_SIZE, height: SWATCH_SIZE };
		const labelLines = ruler.wrap(label, LABEL_SIZE, area.x + area.width - textLeft, bodyFont);
		const labelAt = { x: textLeft, y: top + numberHeight };
		const numberStyle = { font: numberFont, color: numberColor, ...inChart };
		const shape = { kind: 'rectangle', ...swatch, ...paint } as const;
		legend.shapes.push({ role: 'chart', shape, ...inChart });
		legend.texts.push(
			placeText('chart', [number], NUMBER_SIZE, { x: textLeft, y: top }, numberStyle),
			placeText('chart', labelLines, LABEL_SIZE, labelAt, inChart),
		);
	});
	return legend;
}
