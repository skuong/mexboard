import type { ComparedSide_Serialize } from '@/bindings';
import type { SceneRect } from '@/features/presentation/model/deck';
import type { TextRuler } from '../../text-ruler';
import type { ThemeStyle } from '../../theme/slide-themes';
import { heightOf, noParts, type PlacedParts, placeText } from '../placed-parts';

const PADDING = 40;
const TITLE_SIZE = 40;
const VALUE_SIZE = 108;
const POINT_SIZE = 35;
const GAP_AROUND_LINE = 18;
const LINE_OPACITY = 0.4;

type SideToPlace = {
	side: ComparedSide_Serialize;
	item: number;
	isHighlighted: boolean;
	scale: number;
	largestValueSize: number;
};

export function comparedSide(
	{ side, item, isHighlighted, scale, largestValueSize }: SideToPlace,
	area: SceneRect,
	theme: ThemeStyle,
	ruler: TextRuler,
): { parts: PlacedParts; height: number } {
	const { accent, onAccent, ink, paper, quiet, bodyFont, numberFont, isDrawnByHand } = theme;
	const color = isHighlighted ? onAccent : ink;
	const x = area.x + PADDING;
	const width = area.width - 2 * PADDING;
	const inSide = { role: 'side', item, group: `side-${item}` } as const;
	const parts = noParts();
	parts.shapes.push({
		...inSide,
		shape: {
			kind: 'rectangle',
			...area,
			fill: isHighlighted ? accent : paper,
			stroke: isHighlighted ? accent : quiet,
			lineWidth: theme.lineWidth,
			cornerRadius: theme.heading === 'band' ? 0 : 16,
			isDrawnByHand,
		},
	});

	let top = area.y + PADDING;
	const write = (text: string, size: number, font: ThemeStyle['bodyFont']) => {
		const lines = ruler.wrap(text, size, width, font);
		parts.texts.push(placeText('side', lines, size, { x, y: top }, { ...inSide, font, color }));
		top += heightOf(lines, size, font);
	};
	write(side.title, TITLE_SIZE * scale, bodyFont);
	if (side.value) {
		write(side.value, Math.min(VALUE_SIZE * scale, largestValueSize), numberFont);
	}
	top += GAP_AROUND_LINE;
	for (const point of side.points ?? []) {
		const points = [
			[x, top],
			[x + width, top],
		] as const;
		const line = { stroke: color, lineWidth: 1, opacity: LINE_OPACITY };
		parts.shapes.push({ ...inSide, shape: { kind: 'line', points, ...line } });
		top += GAP_AROUND_LINE;
		write(point, POINT_SIZE * scale, bodyFont);
		top += GAP_AROUND_LINE;
	}
	return { parts, height: top + PADDING / 2 - area.y };
}

export function valueSizeThatFits(
	sides: readonly ComparedSide_Serialize[],
	sideWidth: number,
	{ numberFont }: ThemeStyle,
	ruler: TextRuler,
): number {
	const widths = sides.map(({ value = '' }) => ruler.widthOf(value ?? '', VALUE_SIZE, numberFont));
	const widest = Math.max(1, ...widths);
	return (VALUE_SIZE * (sideWidth - 2 * PADDING)) / widest;
}
