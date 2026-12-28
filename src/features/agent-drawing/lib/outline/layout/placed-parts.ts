import type { SceneRect } from '@/features/presentation/model/deck';
import type { PartRole } from '../outline-part';

/** Excalidraw's line height for its hand-drawn font. */
export const LINE_HEIGHT = 1.25;

export type WrapText = (text: string, fontSize: number, maxWidth: number) => string[];

export type PlacedText = {
	role: Exclude<PartRole, 'slide' | 'icon' | 'diagram'>;
	text: string;
	fontSize: number;
	x: number;
	y: number;
	/** Centered text is moved into place once its width is measured. */
	centerIn: SceneRect | null;
	/** The bullet or card it belongs to, from 0. */
	item?: number;
};

/** An icon goes in the middle of its area, as large as fits. */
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
