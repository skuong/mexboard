import type { SceneRect } from '@/features/presentation/model/deck';
import type { PartRole } from '../outline-part';
import type { ClickOrder } from '../slide-clicks';
import { SLIDE_FONTS, type SlideFont } from '../theme/slide-font';
import type { SlideShape } from './slide-shape';

export type WrapText = (text: string, fontSize: number, maxWidth: number) => string[];

type InSlideOrder = ClickOrder & { group?: string };

export type PlacedText = InSlideOrder & {
	role: PartRole;
	text: string;
	fontSize: number;
	x: number;
	y: number;
	centerIn: SceneRect | null;
	rightEdge?: number;
	font?: SlideFont;
	color?: string;
	wordsBeforeCapitals?: string;
};

export type PlacedIcon = InSlideOrder & { icon: string; area: SceneRect };

export type PlacedShape = InSlideOrder & { role: PartRole; shape: SlideShape };

export type PlacedParts = { texts: PlacedText[]; icons: PlacedIcon[]; shapes: PlacedShape[] };

export const noParts = (): PlacedParts => ({ texts: [], icons: [], shapes: [] });

export function joinParts(...groups: readonly PlacedParts[]): PlacedParts {
	return {
		texts: groups.flatMap(({ texts }) => texts),
		icons: groups.flatMap(({ icons }) => icons),
		shapes: groups.flatMap(({ shapes }) => shapes),
	};
}

export function placeText(
	role: PlacedText['role'],
	lines: string[],
	fontSize: number,
	position: { x: number; y: number },
	more: Partial<Omit<PlacedText, 'role' | 'text' | 'fontSize' | 'x' | 'y'>> = {},
): PlacedText {
	return { role, text: lines.join('\n'), fontSize, ...position, centerIn: null, ...more };
}

export function heightOf(lines: string[], fontSize: number, font: SlideFont = 'hand'): number {
	return lines.length * fontSize * SLIDE_FONTS[font].lineHeight;
}
