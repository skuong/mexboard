import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { joinParts, type PlacedParts } from '../placed-parts';
import type { ValueChart } from './chart';
import { hundredSquares } from './hundred-squares';
import { numberWithUnit } from './number-with-unit';
import { partPaints } from './part-paints';
import { partsLegend } from './parts-legend';

const WIDEST_GRID = 0.48;
const GAP_AFTER_GRID = 70;
const ROOMY_ROW = 120;

export function partsChart(
	{ values, unit, highlight }: ValueChart,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const areHighlighted = values.map(({ label }) => highlight.includes(label));
	const paints = partPaints(areHighlighted, theme);
	const parts = values.map(({ label, value }, index) => ({
		label,
		value,
		number: numberWithUnit(value, unit),
		numberColor: areHighlighted[index] ? theme.accent : theme.ink,
		paint: paints[index] ?? {},
	}));
	const gridSize = Math.min(area.height, area.width * WIDEST_GRID);
	const legendLeft = area.x + gridSize + GAP_AFTER_GRID;
	const legendWidth = area.x + area.width - legendLeft;
	const legendHeight = Math.max(gridSize, Math.min(area.height, parts.length * ROOMY_ROW));
	const legendArea = { x: legendLeft, y: area.y, width: legendWidth, height: legendHeight };
	return joinParts(
		hundredSquares(parts, { x: area.x, y: area.y, size: gridSize }),
		partsLegend(parts, legendArea, theme, ruler),
	);
}
