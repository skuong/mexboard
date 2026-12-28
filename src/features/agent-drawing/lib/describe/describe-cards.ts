import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { OutlineCard_Deserialize } from '@/bindings';
import type { OutlinePart } from '../outline/outline-part';
import { readText } from './read-text';

type CardPiece = { element: ExcalidrawElement; part: OutlinePart | null };

/** The slide's cards as an outline would write them, in order. */
export function describeCards(pieces: readonly CardPiece[]): OutlineCard_Deserialize[] {
	const titles = pieces.filter(({ part }) => part?.role === 'cardTitle');
	return titles.map(({ element, part: titlePart }) => {
		const inCard = pieces.filter(({ part }) => part?.item === titlePart?.item);
		const text = inCard.find(({ part }) => part?.role === 'cardText');
		return {
			title: readText(element).join(),
			text: text ? readText(text.element).join() : null,
			icon: inCard.find(({ part }) => part?.role === 'icon')?.part?.icon ?? null,
		};
	});
}
