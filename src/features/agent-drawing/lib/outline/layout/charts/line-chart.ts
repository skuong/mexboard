import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, joinParts, noParts, type PlacedParts, placeText } from '../placed-parts';
import { spreadOut } from '../spread-out';
import { axisMarks } from './axis-marks';
import type { LineChart } from './chart';
import { lineChartAxes } from './line-chart-axes';
import { plotArea } from './plot-area';

const NAME_SIZE = 32;
const WIDEST_NAMES = 0.25;
const GAP = 20;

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
		{ ...area, width: area.width - nameWidth - GAP },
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

	const namesFromTopToBottom = quietLinesFirst
		.map(({ label, values }, item) => {
			const nameLines = ruler.wrap(label, NAME_SIZE, nameWidth, numberFont);
			const height = heightOf(nameLines, NAME_SIZE, numberFont);
			const wishedTop = plot.up(values.at(-1) ?? 0) - height / 2;
			return { label, nameLines, item, height, wishedTop };
		})
		.sort((a, b) => a.wishedTop - b.wishedTop);
	const space = { gap: 4, from: area.y, to: plot.bottom + NAME_SIZE };
	const nameTops = spreadOut(namesFromTopToBottom, space);
	namesFromTopToBottom.forEach(({ label, nameLines, item }, index) => {
		const at = { x: plot.right + GAP, y: nameTops[index] ?? 0 };
		lines.texts.push(
			placeText('chart', nameLines, NAME_SIZE, at, {
				font: numberFont,
				color: highlight.includes(label) ? accent : ink,
				item,
				isAfterShape: true,
				group: `line-${item}`,
			}),
		);
	});
	return joinParts(lineChartAxes({ plot, marks, steps, unit: chart.unit }, theme), lines);
}
