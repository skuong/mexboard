import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, noParts, type PlacedParts, placeText } from '../placed-parts';
import type { SlidePoint } from '../slide-shape';
import { numberWithUnit } from './number-with-unit';
import { AXIS_TEXT_SIZE, type PlotArea } from './plot-area';

const GAP = 18;
const STEP_NAME_WIDTH = 2;
const FEWEST_PIXELS_BETWEEN_NAMES = 110;

type Axes = {
	plot: PlotArea;
	marks: readonly number[];
	steps: readonly string[];
	unit: string | null;
};

export function lineChartAxes(
	{ plot, marks, steps, unit }: Axes,
	{ ink, muted, quiet }: ThemeStyle,
): PlacedParts {
	const axes = noParts();
	const group = 'axes';
	const baseline = marks.includes(0) ? 0 : marks[0];
	for (const mark of marks) {
		const y = plot.up(mark);
		const points: SlidePoint[] = [
			[plot.left, y],
			[plot.right, y],
		];
		const line =
			mark === baseline ? { stroke: ink, lineWidth: 2 } : { stroke: quiet, lineWidth: 1 };
		axes.shapes.push({ role: 'chart', shape: { kind: 'line', points, ...line }, group });
		const numberTop = y - heightOf(['0'], AXIS_TEXT_SIZE) / 2;
		axes.texts.push(
			placeText(
				'chart',
				[numberWithUnit(mark, unit)],
				AXIS_TEXT_SIZE,
				{ x: plot.left, y: numberTop },
				{ rightEdge: plot.left - GAP, color: muted, group },
			),
		);
	}
	const pixelsBetweenSteps = plot.across(1) - plot.across(0);
	const namedEvery = Math.ceil(FEWEST_PIXELS_BETWEEN_NAMES / pixelsBetweenSteps);
	steps.forEach((step, index) => {
		if (index % namedEvery !== 0) return;
		const x = plot.across(index) - STEP_NAME_WIDTH / 2;
		const y = plot.bottom + GAP;
		const centerIn = { x, y, width: STEP_NAME_WIDTH, height: 0 };
		axes.texts.push(
			placeText('chart', [step], AXIS_TEXT_SIZE, { x, y }, { centerIn, color: muted, group }),
		);
	});
	return axes;
}
