import type { OutlineStep_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { noParts, type PlacedParts } from '../placed-parts';
import type { SlidePoint } from '../slide-shape';
import { placeStep, STEP_MARKER_SIZE } from './placed-step';

const GAP_BETWEEN_COLUMNS = 40;
const LINE_HEIGHT_ON_SLIDE = 0.24;
const GAP_AFTER_MARKER = 36;
const GAP_UNDER_MARKER = 36;
const LARGEST_ROW = 190;

export function stepList(
	steps: readonly OutlineStep_Serialize[],
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const placement = theme.heading === 'side' ? downTheSlide : acrossTheSlide;
	const { markerAt, textAt, textWidth } = placement(steps.length, area);
	const list = noParts();
	const middleOf = ({ x, y }: Place): SlidePoint => [
		x + STEP_MARKER_SIZE / 2,
		y + STEP_MARKER_SIZE / 2,
	];
	list.shapes.push({
		role: 'step',
		shape: {
			kind: 'line',
			points: [middleOf(markerAt(0)), middleOf(markerAt(steps.length - 1))],
			stroke: theme.quiet,
			lineWidth: 5,
			isDrawnByHand: theme.isDrawnByHand,
		},
	});
	steps.forEach((step, item) => {
		const isLast = item === steps.length - 1;
		const place = { marker: markerAt(item), text: textAt(item), textWidth };
		const placed = placeStep({ step, item, isLast }, place, theme, ruler);
		list.shapes.push(...placed.shapes);
		list.texts.push(...placed.texts);
	});
	return list;
}

type Place = { x: number; y: number };
type StepPlacement = {
	markerAt: (item: number) => Place;
	textAt: (item: number) => Place;
	textWidth: number;
};

function acrossTheSlide(count: number, area: SceneRect): StepPlacement {
	const columnWidth = (area.width + GAP_BETWEEN_COLUMNS) / count;
	const top = area.y + area.height * LINE_HEIGHT_ON_SLIDE;
	const left = (item: number) => area.x + item * columnWidth;
	return {
		markerAt: (item) => ({ x: left(item), y: top }),
		textAt: (item) => ({ x: left(item), y: top + STEP_MARKER_SIZE + GAP_UNDER_MARKER }),
		textWidth: columnWidth - GAP_BETWEEN_COLUMNS,
	};
}

function downTheSlide(count: number, area: SceneRect): StepPlacement {
	const rowHeight = Math.min(LARGEST_ROW, area.height / count);
	const textLeft = area.x + STEP_MARKER_SIZE + GAP_AFTER_MARKER;
	return {
		markerAt: (item) => ({ x: area.x, y: area.y + item * rowHeight }),
		textAt: (item) => ({ x: textLeft, y: area.y + item * rowHeight }),
		textWidth: area.x + area.width - textLeft,
	};
}
