import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { OutlineSlide_Serialize } from '@/bindings';
import { element, frame } from '@/features/presentation/model/testing/scene-fixtures';
import { OUTLINE_PART_KEY, type PartRole } from '../../outline/outline-part';

export type DrawnPart = { role: PartRole } & Record<string, unknown>;

export const goodSlide: OutlineSlide_Serialize = {
	key: 'goals',
	title: 'Two goals decide this quarter',
	bullets: ['Ship sync to everyone', 'Halve paste lag'],
	notes: 'Sync comes first.',
};

export function drawSlide(
	slide: OutlineSlide_Serialize,
	parts: DrawnPart[] = [],
	order = 0,
): ExcalidrawElement[] {
	const partData = (role: PartRole) => ({ [OUTLINE_PART_KEY]: { slideKey: slide.key, role } });
	const slideFrame = frame(
		slide.key,
		{},
		{
			order,
			notes: slide.notes ?? '',
			transition: slide.transition ?? 'fade',
			hidden: slide.hidden ?? false,
		},
	);
	return [
		...parts.map(({ role, ...fields }, index) =>
			element(`${slide.key}-${index}`, {
				type: 'text',
				text: '',
				fontSize: 40,
				x: 100,
				y: 100,
				angle: 0,
				frameId: slide.key,
				customData: partData(role),
				...fields,
			}),
		),
		{ ...slideFrame, customData: { ...slideFrame.customData, ...partData('slide') } },
	];
}
