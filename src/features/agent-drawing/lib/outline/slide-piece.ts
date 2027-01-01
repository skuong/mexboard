import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { OutlineSlide_Serialize } from '@/bindings';
import { withBuildStep } from '@/features/presentation/model/build-step';
import { type OutlinePart, withOutlinePart } from './outline-part';
import { type ClickOrder, clicksPerItem } from './slide-clicks';

type PartOnSlide = Omit<OutlinePart, 'slideKey'>;

export type FinishPiece = (
	element: ExcalidrawElement,
	part: PartOnSlide,
	order?: ClickOrder,
) => ExcalidrawElement;

export function pieceFinisher(slide: OutlineSlide_Serialize, frameId: string): FinishPiece {
	const clickToShow = slide.build === 'eachBullet' ? clicksPerItem() : () => null;
	return (element, part, order = part) => {
		const customData = withOutlinePart(element, { slideKey: slide.key, ...part });
		const step = clickToShow(order);
		return {
			...element,
			frameId,
			customData: step ? withBuildStep({ customData }, step) : customData,
		};
	};
}

export function groupIdsByName() {
	const idByName = new Map<string, string>();
	return (name: string | undefined): string[] => {
		if (!name) return [];
		const id = idByName.get(name) ?? crypto.randomUUID();
		idByName.set(name, id);
		return [id];
	};
}

export function inOneGroup(elements: readonly ExcalidrawElement[]): ExcalidrawElement[] {
	const groupId = crypto.randomUUID();
	return elements.map((element) => ({ ...element, groupIds: [...element.groupIds, groupId] }));
}
