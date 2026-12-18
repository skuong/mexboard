import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { BUILD_STEP_KEY, type BuildStep, DEFAULT_BUILD_STEP } from '../build-step';
import { SLIDE_SETTINGS_KEY, type SlideSettings } from '../slide-settings';

type FixtureFields = Record<string, unknown>;

/** A minimal scene element for tests; only the fields the model reads are filled in. */
export function element(id: string, fields: FixtureFields = {}): ExcalidrawElement {
	return {
		id,
		type: 'rectangle',
		x: 0,
		y: 0,
		width: 100,
		height: 100,
		opacity: 100,
		isDeleted: false,
		frameId: null,
		customData: undefined,
		...fields,
	} as unknown as ExcalidrawElement;
}

export function frame(
	id: string,
	fields: FixtureFields = {},
	settings?: Partial<SlideSettings>,
): ExcalidrawElement {
	return element(id, {
		type: 'frame',
		width: 1600,
		height: 900,
		name: null,
		customData: settings ? { [SLIDE_SETTINGS_KEY]: settings } : undefined,
		...fields,
	});
}

export function step(id: string, changes: Partial<BuildStep> = {}): BuildStep {
	return { id, order: 0, ...DEFAULT_BUILD_STEP, ...changes };
}

export function animated(
	id: string,
	frameId: string,
	buildStep: BuildStep,
	fields: FixtureFields = {},
): ExcalidrawElement {
	return element(id, { frameId, customData: { [BUILD_STEP_KEY]: buildStep }, ...fields });
}
