import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { SlideFont } from '../../theme/slide-font';
import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, noParts, type PlacedParts, placeText } from '../placed-parts';
import type { ShapePaint, SlideShape } from '../slide-shape';
import type { ValueChart } from './chart';
import { numberWithUnit } from './number-with-unit';

const LABEL_SIZE = 32;
const NUMBER_SIZE = 40;
const WIDEST_LABELS = 0.4;
const TALLEST_BAR = 78;
const BAR_SHARE_OF_ROW = 0.68;
const GAP = 24;

export function barChart(
	{ values, unit, highlight }: ValueChart,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const { bodyFont, numberFont, ink, accent } = theme;
	const bars = values.map(({ label, value }) => ({
		label,
		value,
		number: numberWithUnit(value, unit),
		isHighlighted: highlight.includes(label),
	}));
	const widestLabel = widest(
		bars.map(({ label }) => label),
		LABEL_SIZE,
		bodyFont,
		ruler,
	);
	const widestNumber = widest(
		bars.map(({ number }) => number),
		NUMBER_SIZE,
		numberFont,
		ruler,
	);
	const labelWidth = Math.min(widestLabel, area.width * WIDEST_LABELS);
	const baseline = area.x + labelWidth + GAP;
	const longestBar = area.x + area.width - baseline - widestNumber - 2 * GAP;
	const largestValue = Math.max(...bars.map(({ value }) => value), Number.MIN_VALUE);
	const rowHeight = area.height / bars.length;
	const barHeight = Math.min(TALLEST_BAR, rowHeight * BAR_SHARE_OF_ROW);

	const chart = noParts();
	bars.forEach(({ label, value, number, isHighlighted }, item) => {
		const inChart = { item, group: 'chart' };
		const middle = area.y + rowHeight * (item + 0.5);
		const width = (value / largestValue) * longestBar;
		if (width > 0) {
			const bar = { x: baseline, y: middle - barHeight / 2, width, height: barHeight };
			const shape: SlideShape = { kind: 'rectangle', ...bar, ...barPaint(theme, isHighlighted) };
			chart.shapes.push({ role: 'chart', shape, ...inChart });
		}
		const labelLines = ruler.wrap(label, LABEL_SIZE, labelWidth, bodyFont);
		const labelTop = middle - heightOf(labelLines, LABEL_SIZE, bodyFont) / 2;
		const numberTop = middle - heightOf([number], NUMBER_SIZE, numberFont) / 2;
		const labelStyle = { rightEdge: baseline - GAP, ...inChart };
		const numberColor = isHighlighted ? accent : ink;
		const numberStyle = { font: numberFont, color: numberColor, ...inChart };
		const numberAt = { x: baseline + width + GAP, y: numberTop };
		chart.texts.push(
			placeText('chart', labelLines, LABEL_SIZE, { x: area.x, y: labelTop }, labelStyle),
			placeText('chart', [number], NUMBER_SIZE, numberAt, numberStyle),
		);
	});
	const baselineShape: SlideShape = {
		kind: 'line',
		points: [
			[baseline, area.y],
			[baseline, area.y + area.height],
		],
		stroke: ink,
		lineWidth: 2,
		isDrawnByHand: theme.isDrawnByHand,
	};
	chart.shapes.push({ role: 'chart', shape: baselineShape, group: 'chart' });
	return chart;
}

function widest(texts: readonly string[], fontSize: number, font: SlideFont, ruler: TextRuler) {
	return Math.max(...texts.map((text) => ruler.widthOf(text, fontSize, font)));
}

function barPaint(
	{ accent, quiet, isDrawnByHand }: ThemeStyle,
	isHighlighted: boolean,
): ShapePaint {
	const color = isHighlighted ? accent : quiet;
	if (!isDrawnByHand) return { fill: color };
	return { fill: color, stroke: color, isHatched: true, isDrawnByHand, lineWidth: 2 };
}
