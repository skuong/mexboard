import type { SceneRect } from '@/features/presentation/model/deck';
import type { PartRole } from '../outline-part';

export const LINE_HEIGHT = 1.25;

export type WrapText = (text: string, fontSize: number, maxWidth: number) => string[];

export type PlacedText = {
	role: Exclude<PartRole, 'slide' | 'icon' | 'diagram'>;
	text: string;
	fontSize: number;
	x: number;
	y: number;
	centerIn: SceneRect | null;
	item?: number;
};

export type PlacedIcon = { icon: string; area: SceneRect; item?: number };

export type PlacedParts = { texts: PlacedText[]; icons: PlacedIcon[] };

export function placeText(
	role: PlacedText['role'],
	lines: string[],
	fontSize: number,
	position: { x: number; y: number },
	more: Pick<PlacedText, 'item'> & { centerIn?: SceneRect } = {},
): PlacedText {
	const { centerIn = null, item } = more;
	return { role, text: lines.join('\n'), fontSize, x: position.x, y: position.y, centerIn, item };
}

export function heightOf(lines: string[], fontSize: number): number {
	return lines.length * fontSize * LINE_HEIGHT;
}
