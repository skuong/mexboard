import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { numberWithUnit } from './number-with-unit';

export const AXIS_TEXT_SIZE = 24;
const GAP_AFTER_NUMBERS = 18;
const ROOM_FOR_STEP_NAMES = 50;
const ROOM_FOR_HALF_A_NUMBER = 16;

export type PlotArea = {
	left: number;
	right: number;
	top: number;
	bottom: number;
	across: (step: number) => number;
	up: (value: number) => number;
};

type Axes = { marks: readonly number[]; unit: string | null; stepCount: number };

export function plotArea(
	area: SceneRect,
	{ marks, unit, stepCount }: Axes,
	{ bodyFont }: ThemeStyle,
	ruler: TextRuler,
): PlotArea {
	const numberWidths = marks.map((mark) =>
		ruler.widthOf(numberWithUnit(mark, unit), AXIS_TEXT_SIZE, bodyFont),
	);
	const left = area.x + Math.max(...numberWidths) + GAP_AFTER_NUMBERS;
	const right = area.x + area.width;
	const top = area.y + ROOM_FOR_HALF_A_NUMBER;
	const bottom = area.y + area.height - ROOM_FOR_STEP_NAMES;
	const [lowest = 0, highest = 1] = [marks[0], marks.at(-1)];
	return {
		left,
		right,
		top: area.y,
		bottom,
		across: (step) => left + ((right - left) * step) / Math.max(1, stepCount - 1),
		up: (value) => bottom - ((bottom - top) * (value - lowest)) / (highest - lowest),
	};
}
