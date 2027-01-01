import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DrawnShape_Serialize } from '@/bindings';
import { GAP_BEFORE_SHAPE } from './arrow-between';

type DrawnPiece = { source: DrawnShape_Serialize; elements: ExcalidrawElement[] };
type ArrowBinding = { elementId: string; focus: number; gap: number };

const KINDS_THAT_HOLD_ARROWS: readonly string[] = [
	'rectangle',
	'ellipse',
	'diamond',
	'text',
	'title',
];

export function tieArrows(pieces: readonly DrawnPiece[]): ExcalidrawElement[][] {
	const elementIdByShapeId = new Map(
		pieces.flatMap(({ source: { id, kind }, elements: [element] }) =>
			id && element && KINDS_THAT_HOLD_ARROWS.includes(kind) ? [[id, element.id]] : [],
		),
	);
	const bindingTo = (shapeId: string | null | undefined): ArrowBinding | null => {
		const elementId = shapeId ? elementIdByShapeId.get(shapeId) : undefined;
		return elementId ? { elementId, focus: 0, gap: GAP_BEFORE_SHAPE } : null;
	};
	const tiedArrows = pieces.flatMap(({ source, elements: [arrow] }) => {
		if (source.kind !== 'arrow' || !arrow) return [];
		return [{ ...arrow, startBinding: bindingTo(source.from), endBinding: bindingTo(source.to) }];
	});
	const arrowById = new Map(tiedArrows.map((arrow) => [arrow.id, arrow as ExcalidrawElement]));
	const arrowsHeldBy = ({ id }: ExcalidrawElement) =>
		tiedArrows.filter(({ startBinding, endBinding }) =>
			[startBinding?.elementId, endBinding?.elementId].includes(id),
		);
	return pieces.map(({ elements }) =>
		elements.map(
			(element) => arrowById.get(element.id) ?? withArrows(element, arrowsHeldBy(element)),
		),
	);
}

function withArrows(
	element: ExcalidrawElement,
	arrows: readonly { id: string }[],
): ExcalidrawElement {
	if (arrows.length === 0) return element;
	const heldArrows = arrows.map(({ id }) => ({ type: 'arrow' as const, id }));
	return { ...element, boundElements: [...(element.boundElements ?? []), ...heldArrows] };
}
