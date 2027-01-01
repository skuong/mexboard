import type { PictureLabel_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { Picture } from '../../picture/read-picture';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { joinParts, noParts, type PlacedParts } from '../placed-parts';
import type { SlidePoint, SlideShape } from '../slide-shape';
import { arrangeLabels, type PlacedLabel } from './arrange-labels';
import { labelTangle } from './label-tangle';
import { labelWords, placeLabelWords } from './label-words';
import { pictureParts } from './picture-parts';
import { scaleToFit } from './place-picture';
import type { Side } from './tip-on-part';

const DOT_SIZE = 20;
const DOT_LINE_WIDTH = 4;

export function labeledPicture(
	picture: Picture,
	labels: readonly PictureLabel_Serialize[],
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): PlacedParts {
	const words = labels.map((label) => labelWords(label, theme, ruler));
	const widestPicture = picture.bounds.width * scaleToFit(picture, area);
	const arrangements = allSideChoices(labels.length).map((sides) => {
		const arrangement = arrangeLabels(picture, words, sides, area);
		return { ...arrangement, tangle: labelTangle(arrangement, { widestPicture }) };
	});
	const clearest = arrangements.reduce((best, next) => (next.tangle < best.tangle ? next : best));
	const placedLabels = clearest.labels.map((label, item): PlacedParts => {
		const wordsAt = { edge: label.wordsEdge, top: label.wordsTop, side: label.side, item };
		const ownWords = words[item];
		return {
			...lineToWords(label, item, theme),
			texts: ownWords ? placeLabelWords(ownWords, wordsAt, theme) : [],
		};
	});
	return joinParts(pictureParts(clearest.shapes, theme), ...placedLabels);
}

function allSideChoices(labelCount: number): Side[][] {
	return Array.from({ length: 2 ** labelCount }, (_, choice) =>
		Array.from({ length: labelCount }, (_, label) => ((choice >> label) & 1 ? 'left' : 'right')),
	);
}

function lineToWords({ tip, lineEnd }: PlacedLabel, item: number, theme: ThemeStyle): PlacedParts {
	const { accent, paper, lineWidth, isDrawnByHand } = theme;
	const [x, y] = [tip[0] - DOT_SIZE / 2, tip[1] - DOT_SIZE / 2];
	const line: SlideShape = {
		kind: 'line',
		points: [edgeOfDotTowards(lineEnd, tip), lineEnd],
		stroke: accent,
		lineWidth: lineWidth + 1,
		isDrawnByHand,
	};
	const dot: SlideShape = {
		kind: 'ellipse',
		...{ x, y, width: DOT_SIZE, height: DOT_SIZE },
		fill: paper,
		stroke: accent,
		lineWidth: DOT_LINE_WIDTH,
	};
	const inLabel = { role: 'label', item, group: `label-${item}`, effect: 'sketchIn' } as const;
	return { ...noParts(), shapes: [dot, line].map((shape) => ({ shape, ...inLabel })) };
}

function edgeOfDotTowards([endX, endY]: SlidePoint, [x, y]: SlidePoint): SlidePoint {
	const length = Math.max(1, Math.hypot(endX - x, endY - y));
	const share = DOT_SIZE / 2 / length;
	return [x + (endX - x) * share, y + (endY - y) * share];
}
