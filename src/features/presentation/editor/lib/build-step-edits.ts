import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { type BuildStep, readBuildStep, withBuildStep } from '../../model/build-step';
import type { DeckSlide } from '../../model/deck';
import { updateCustomData } from './update-custom-data';

/** Gives the elements one shared animation, or removes theirs when `step` is null. */
export function setElementsBuildStep(
	api: ExcalidrawImperativeAPI,
	elementIds: readonly string[],
	step: BuildStep | null,
) {
	const ids = new Set(elementIds);
	updateCustomData(
		api,
		(element) => ids.has(element.id),
		(element) => withBuildStep(element, step),
	);
}

/** Saves the build order of a slide's steps as listed. */
export function saveStepOrder(api: ExcalidrawImperativeAPI, slide: DeckSlide, stepIds: string[]) {
	const orderById = new Map(stepIds.map((id, order) => [id, order]));
	const slideElementIds = new Set(slide.elementIds);
	updateCustomData(
		api,
		(element) => {
			const step = readBuildStep(element);
			return slideElementIds.has(element.id) && step !== null && orderById.has(step.id);
		},
		(element) => {
			const step = readBuildStep(element) as BuildStep;
			return withBuildStep(element, { ...step, order: orderById.get(step.id) ?? step.order });
		},
	);
}

/** Changes a step on every element that plays it. */
export function updateBuildStep(
	api: ExcalidrawImperativeAPI,
	stepId: string,
	changes: Partial<Omit<BuildStep, 'id'>>,
) {
	updateCustomData(
		api,
		(element) => readBuildStep(element)?.id === stepId,
		(element) => withBuildStep(element, { ...(readBuildStep(element) as BuildStep), ...changes }),
	);
}

/** Takes a step off every element that plays it, so they show from the start. */
export function removeBuildStep(api: ExcalidrawImperativeAPI, stepId: string) {
	updateCustomData(
		api,
		(element) => readBuildStep(element)?.id === stepId,
		(element) => withBuildStep(element, null),
	);
}
