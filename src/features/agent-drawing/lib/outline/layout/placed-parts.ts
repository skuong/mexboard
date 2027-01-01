import type { SceneRect } from '@/features/presentation/model/deck';
import type { PartRole } from '../outline-part';
import { SLIDE_FONTS, type SlideFont } from '../theme/slide-font';
import type { SlideShape } from './slide-shape';

export type WrapText = (text: string, fontSize: number, maxWidth: number) => string[];

export type PlacedText = {
	role: PartRole;
	text: string;
	fontSize: number;
	x: number;
	y: number;
	centerIn: SceneRect | null;
	item?: number;
	font?: SlideFont;
	color?: string;
	wordsBeforeCapitals?: string;
};

export type PlacedIcon = { icon: string; area: SceneRect; item?: number };

export type PlacedShape = { role: PartRole; shape: SlideShape; item?: number };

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
