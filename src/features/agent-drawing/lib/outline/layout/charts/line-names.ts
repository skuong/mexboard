import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, noParts, type PlacedParts, placeText } from '../placed-parts';
import { spreadOut } from '../spread-out';
import type { LineChart } from './chart';
import type { PlotArea } from './plot-area';

export const NAME_SIZE = 32;
export const GAP_BEFORE_NAMES = 20;
const GAP_BETWEEN_NAMES = 4;

type NamesBesidePlot = { highlight: LineChart['highlight']; width: number; plot: PlotArea };

export function lineNames(
	series: LineChart['series'],
	{ highlight, width, plot }: NamesBesidePlot,
	{ accent, ink, numberFont }: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const fromTopToBottom = series
		.map(({ label, values }, item) => {
			const lines = ruler.wrap(label, NAME_SIZE, width, numberFont);
			const height = heightOf(lines, NAME_SIZE, numberFont);
			const wishedTop = plot.up(values.at(-1) ?? 0) - height / 2;
			return { label, lines, item, height, wishedTop };
		})
		.sort((a, b) => a.wishedTop - b.wishedTop);
	const space = { gap: GAP_BETWEEN_NAMES, from: plot.top, to: plot.bottom + NAME_SIZE };
	const tops = spreadOut(fromTopToBottom, space);
	const texts = fromTopToBottom.map(({ label, lines, item }, index) =>
		placeText(
			'chart',
			lines,
			NAME_SIZE,
			{ x: plot.right + GAP_BEFORE_NAMES, y: tops[index] ?? plot.top },
			{
				font: numberFont,
				color: highlight.includes(label) ? accent : ink,
				item,
				isAfterShape: true,
				group: `line-${item}`,
			},
		),
	);
	return { ...noParts(), texts };
}
