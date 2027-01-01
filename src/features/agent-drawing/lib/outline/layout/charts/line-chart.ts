import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { joinParts, noParts, type PlacedParts } from '../placed-parts';
import { axisMarks } from './axis-marks';
import type { LineChart } from './chart';
import { lineChartAxes } from './line-chart-axes';
import { GAP_BEFORE_NAMES, lineNames, NAME_SIZE } from './line-names';
import { plotArea } from './plot-area';

const WIDEST_NAMES = 0.25;

export function lineChart(
	chart: LineChart,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const { accent, ink, numberFont, isDrawnByHand } = theme;
	const { series, steps, highlight } = chart;
	const widestName = Math.max(
		...series.map(({ label }) => ruler.widthOf(label, NAME_SIZE, numberFont)),
	);
	const nameWidth = Math.min(widestName, area.width * WIDEST_NAMES);
	const marks = axisMarks(series.flatMap(({ values }) => values));
	const plot = plotArea(
		{ ...area, width: area.width - nameWidth - GAP_BEFORE_NAMES },
		{ marks, unit: chart.unit, stepCount: steps.length },
		theme,
		ruler,
	);

	const quietLinesFirst = [...series].sort(
		(a, b) => Number(highlight.includes(a.label)) - Number(highlight.includes(b.label)),
	);
	const lines = noParts();
	quietLinesFirst.forEach(({ label, values }, item) => {
		const isHighlighted = highlight.includes(label);
		lines.shapes.push({
			role: 'chart',
			shape: {
				kind: 'line',
				points: values.map((value, step) => [plot.across(step), plot.up(value)]),
				stroke: isHighlighted ? accent : ink,
				lineWidth: isHighlighted ? 6 : 2.5,
				isDrawnByHand,
			},
			item,
			effect: 'sketchIn',
			group: `line-${item}`,
		});
	});

	const names = lineNames(quietLinesFirst, { highlight, width: nameWidth, plot }, theme, ruler);
	return joinParts(lineChartAxes({ plot, marks, steps, unit: chart.unit }, theme), lines, names);
}
