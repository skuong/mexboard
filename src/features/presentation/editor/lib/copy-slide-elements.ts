import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { BUILD_STEP_KEY } from '../../model/build-step';
import type { SceneRect } from '../../model/deck';
import { readMorphKey, withMorphKey } from '../../model/morph-key';
import { withSlideSettings } from '../../model/slide-settings';

/** A morph needs longer than a fade to follow the shapes moving. */
const MORPH_MS = 1000;

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/**
 * Copies a slide's frame and everything in it to `rect`. Each copied shape
 * carries the morph name of its original, so the copy arrives by Morph with
 * every shape paired. Animations are left off the copies, so every shape is
 * already showing when the slide arrives and has something to morph from.
 */
export function copySlideElements(
	elements: readonly ExcalidrawElement[],
	frameId: string,
	rect: SceneRect,
	newId: () => string,
): ExcalidrawElement[] {
	const frame = elements.find((element) => element.id === frameId && !element.isDeleted);
	if (!frame) return [];
	const originals = [
		frame,
		...elements.filter((element) => element.frameId === frameId && !element.isDeleted),
	];
	const ids = new Map(originals.map((element) => [element.id, newId()]));
	const groupIds = new Map<string, string>();
	const copyGroupId = (id: string) => groupIds.get(id) ?? groupIds.set(id, newId()).get(id);
	const offset = { x: rect.x - frame.x, y: rect.y - frame.y };

	return originals.map((original) => {
		const copy = {
			...original,
			id: ids.get(original.id),
			x: original.x + offset.x,
			y: original.y + offset.y,
			frameId: original.frameId ? (ids.get(original.frameId) ?? null) : null,
			groupIds: original.groupIds.map(copyGroupId),
			boundElements:
				original.boundElements?.flatMap((bound) => {
					const id = ids.get(bound.id);
					return id ? [{ ...bound, id }] : [];
				}) ?? null,
			index: null,
			version: 1,
			versionNonce: Math.floor(Math.random() * 2 ** 31),
			updated: Date.now(),
		} as Mutable<ExcalidrawElement> & Record<string, unknown>;
		if ('containerId' in original && original.containerId) {
			copy.containerId = ids.get(original.containerId) ?? null;
		}
		for (const end of ['startBinding', 'endBinding'] as const) {
			const binding = (original as Record<string, unknown>)[end] as { elementId: string } | null;
			if (binding) {
				const elementId = ids.get(binding.elementId);
				copy[end] = elementId ? { ...binding, elementId } : null;
			}
		}
		copy.customData = original === frame ? frameCustomData(original) : shapeCustomData(original);
		if (original === frame && 'name' in original && original.name) {
			copy.name = `${original.name} (copy)`;
		}
		return copy as ExcalidrawElement;
	});
}

function frameCustomData(frame: ExcalidrawElement) {
	return withSlideSettings(frame, {
		transition: 'morph',
		transitionMs: MORPH_MS,
		notes: '',
		richNotes: null,
		hidden: false,
	});
}

function shapeCustomData(shape: ExcalidrawElement) {
	const { [BUILD_STEP_KEY]: _animation, ...rest } = withMorphKey(shape, readMorphKey(shape));
	return rest;
}
