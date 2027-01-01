import type { SceneRect } from '@/features/presentation/model/deck';
import type { Picture, PictureShape } from '../../picture/read-picture';
import type { SlidePoint } from '../slide-shape';
import { spreadOut } from '../spread-out';
import type { LabelWords } from './label-words';
import { placePicture, scaleToFit } from './place-picture';
import { type Side, tipOnPart } from './tip-on-part';

const ROOM_FOR_LINES = 80;
const GAP_BEFORE_WORDS = 16;
const GAP_BETWEEN_LABELS = 28;

export type PlacedLabel = {
	part: string;
	side: Side;
	tip: SlidePoint;
	lineEnd: SlidePoint;
	wordsEdge: number;
	wordsTop: number;
};
type AimedLabel = Pick<PlacedLabel, 'part' | 'side' | 'tip'> & {
	height: number;
	middleOfFirstLine: number;
	wishedTop: number;
};
export type LabeledArrangement = {
	shapes: PictureShape[];
	pictureWidth: number;
	labels: PlacedLabel[];
};

export function arrangeLabels(
	picture: Picture,
	words: readonly LabelWords[],
	sides: readonly Side[],
	area: SceneRect,
): LabeledArrangement {
	const roomFor = (side: Side) => {
		const widths = words.filter((_, index) => sides[index] === side).map(({ width }) => width);
		return widths.length > 0 ? Math.max(...widths) + ROOM_FOR_LINES : 0;
	};
	const roomForLabels = roomFor('left') + roomFor('right');
	const room = { width: area.width - roomForLabels, height: area.height };
	const pictureWidth = picture.bounds.width * scaleToFit(picture, room);
	const pictureLeft = area.x + (area.width - roomForLabels - pictureWidth) / 2 + roomFor('left');
	const pictureArea = { ...area, x: pictureLeft, width: pictureWidth };
	const shapes = placePicture(picture, pictureArea);

	const edgeOf = (side: Side) =>
		side === 'left' ? pictureLeft - ROOM_FOR_LINES : pictureLeft + pictureWidth + ROOM_FOR_LINES;
	const aimed = words.map(({ part, height, middleOfFirstLine }, index): AimedLabel => {
		const side = sides[index] ?? 'right';
		const tip = tipOnPart(part, side, shapes);
		return { part, side, tip, height, middleOfFirstLine, wishedTop: tip[1] - middleOfFirstLine };
	});
	const topOfPart = new Map([
		...topsOnSide('left', aimed, area),
		...topsOnSide('right', aimed, area),
	]);
	const labels = aimed.map(({ part, side, tip, middleOfFirstLine }): PlacedLabel => {
		const wordsTop = topOfPart.get(part) ?? area.y;
		const wordsEdge = edgeOf(side);
		const beforeWords = side === 'left' ? GAP_BEFORE_WORDS : -GAP_BEFORE_WORDS;
		const lineEnd = [wordsEdge + beforeWords, wordsTop + middleOfFirstLine] as const;
		return { part, side, tip, lineEnd, wordsEdge, wordsTop };
	});
	return { shapes, pictureWidth, labels };
}

function topsOnSide(
	side: Side,
	labels: readonly AimedLabel[],
	area: SceneRect,
): (readonly [part: string, top: number])[] {
	const fromTopToBottom = labels
		.filter((label) => label.side === side)
		.sort((a, b) => a.wishedTop - b.wishedTop);
	const space = { gap: GAP_BETWEEN_LABELS, from: area.y, to: area.y + area.height };
	const tops = spreadOut(fromTopToBottom, space);
	return fromTopToBottom.map(({ part }, index) => [part, tops[index] ?? area.y] as const);
}
