import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DrawnShape_Serialize } from '@/bindings';

type DrawnPiece = { source: DrawnShape_Serialize; elements: ExcalidrawElement[] };

const GAP = 10;
const TIED_KINDS: readonly string[] = ['rectangle', 'ellipse', 'diamond', 'text', 'title'];

export function tieArrows(pieces: readonly DrawnPiece[]): ExcalidrawElement[][] {
	const targetIds = new Map(
		pieces.flatMap(({ source, elements: [first] }) =>
			source.id && first && TIED_KINDS.includes(source.kind) ? [[source.id, first.id]] : [],
		),
	);
	const bindingTo = (id: string | null | undefined) => {
		const elementId = id ? targetIds.get(id) : undefined;
		return elementId ? { elementId, focus: 0, gap: GAP } : null;
	};
	const arrowIdsByTarget = new Map<string, string[]>();
	const withBindings = pieces.map(({ source, elements }) => {
		const [arrow] = elements;
		if (source.kind !== 'arrow' || !arrow) return elements;
		const [startBinding, endBinding] = [bindingTo(source.from), bindingTo(source.to)];
		for (const binding of [startBinding, endBinding]) {
			if (!binding) continue;
			const arrowIds = arrowIdsByTarget.get(binding.elementId) ?? [];
			arrowIdsByTarget.set(binding.elementId, [...arrowIds, arrow.id]);
		}
		return [{ ...arrow, startBinding, endBinding } as ExcalidrawElement];
	});
	return withBindings.map((elements) =>
		elements.map((element) => {
			const arrows = (arrowIdsByTarget.get(element.id) ?? []).map((id) => ({
				type: 'arrow' as const,
				id,
			}));
			if (arrows.length === 0) return element;
			return { ...element, boundElements: [...(element.boundElements ?? []), ...arrows] };
		}),
	);
}
