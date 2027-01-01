import type { OutlineStep_Serialize } from '@/bindings';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, noParts, type PlacedParts, placeText } from '../placed-parts';

export const STEP_MARKER_SIZE = 74;
const NUMBER_SIZE = 34;
const TITLE_SIZE = 40;
const TEXT_SIZE = 30;
const GAP = 6;

type StepToPlace = { step: OutlineStep_Serialize; item: number; isLast: boolean };
type Place = { x: number; y: number };

export function placeStep(
	{ step, item, isLast }: StepToPlace,
	place: { marker: Place; text: Place; textWidth: number },
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const { accent, onAccent, ink, muted, numberFont, bodyFont } = theme;
	const inStep = { item, group: `step-${item}` };
	const marker = { ...place.marker, width: STEP_MARKER_SIZE, height: STEP_MARKER_SIZE };
	const number = [String(item + 1)];
	const numberHeight = heightOf(number, NUMBER_SIZE, numberFont);
	const numberAt = { x: marker.x, y: marker.y + (STEP_MARKER_SIZE - numberHeight) / 2 };
	const titleLines = ruler.wrap(step.title, TITLE_SIZE, place.textWidth, numberFont);
	const textLines = step.text ? ruler.wrap(step.text, TEXT_SIZE, place.textWidth, bodyFont) : [];
	const textTop = place.text.y + heightOf(titleLines, TITLE_SIZE, numberFont) + GAP;
	const texts = [
		placeText('stepNumber', number, NUMBER_SIZE, numberAt, {
			centerIn: marker,
			font: numberFont,
			color: isLast ? onAccent : ink,
			...inStep,
		}),
		placeText('step', titleLines, TITLE_SIZE, place.text, { font: numberFont, ...inStep }),
		placeText(
			'step',
			textLines,
			TEXT_SIZE,
			{ x: place.text.x, y: textTop },
			{ color: muted, ...inStep },
		),
	];
	return {
		...noParts(),
		texts: texts.filter(({ text }) => text),
		shapes: [
			{
				role: 'step',
				shape: {
					kind: 'ellipse',
					...marker,
					fill: isLast ? accent : (theme.background ?? theme.paper),
					stroke: isLast ? accent : ink,
					lineWidth: theme.lineWidth,
					isDrawnByHand: theme.isDrawnByHand,
				},
				...inStep,
			},
		],
	};
}
