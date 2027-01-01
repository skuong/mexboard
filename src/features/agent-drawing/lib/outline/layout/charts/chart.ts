import type { OutlineChart_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import type { PlacedParts } from '../placed-parts';
import { barChart } from './bar-chart';
import { lineChart } from './line-chart';
import { partsChart } from './parts-chart';

type ChartWords = { unit: string | null; highlight: readonly string[] };

export type ValueChart = ChartWords & { values: readonly { label: string; value: number }[] };

export type LineChart = ChartWords & {
	steps: readonly string[];
	series: readonly { label: string; values: readonly number[] }[];
};

const numberOf = (value: number | null) => value ?? 0;

export function placeChart(
	chart: OutlineChart_Serialize,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const words = { unit: chart.unit ?? null, highlight: chart.highlight ?? [] };
	if (chart.kind === 'lines') {
		const series = chart.series.map(({ label, values }) => ({
			label,
			values: values.map(numberOf),
		}));
		return lineChart({ ...words, steps: chart.steps, series }, area, theme, ruler);
	}
	const values = chart.values.map(({ label, value }) => ({ label, value: numberOf(value) }));
	const placeValues = chart.kind === 'parts' ? partsChart : barChart;
	return placeValues({ ...words, values }, area, theme, ruler);
}
