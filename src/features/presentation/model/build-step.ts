import { z } from 'zod';

/** Key under an element's `customData` that holds its animation. */
export const BUILD_STEP_KEY = 'mexboardBuild';

export const BUILD_EFFECTS = ['sketchIn', 'fade', 'rise', 'zoom', 'pop', 'wipe'] as const;
export type BuildEffect = (typeof BUILD_EFFECTS)[number];

export const BUILD_TRIGGERS = ['click', 'withPrevious', 'afterPrevious'] as const;
export type BuildTrigger = (typeof BUILD_TRIGGERS)[number];

/** What happens to the element on the click after it appears. */
export const BUILD_EXITS = ['stay', 'fadeOut', 'dim'] as const;
export type BuildExit = (typeof BUILD_EXITS)[number];

export type BuildStep = {
	/** Shared by every element that animates together, such as a selection. */
	id: string;
	order: number;
	trigger: BuildTrigger;
	effect: BuildEffect;
	durationMs: number;
	delayMs: number;
	exit: BuildExit;
};

export const DEFAULT_BUILD_STEP: Omit<BuildStep, 'id' | 'order'> = {
	trigger: 'click',
	effect: 'sketchIn',
	durationMs: 800,
	delayMs: 0,
	exit: 'stay',
};

const buildStepSchema = z.object({
	id: z.string().min(1),
	order: z.number().catch(0),
	trigger: z.enum(BUILD_TRIGGERS).catch(DEFAULT_BUILD_STEP.trigger),
	effect: z.enum(BUILD_EFFECTS).catch(DEFAULT_BUILD_STEP.effect),
	durationMs: z.number().min(0).max(10000).catch(DEFAULT_BUILD_STEP.durationMs),
	delayMs: z.number().min(0).max(10000).catch(DEFAULT_BUILD_STEP.delayMs),
	exit: z.enum(BUILD_EXITS).catch(DEFAULT_BUILD_STEP.exit),
});

type WithCustomData = { customData?: Record<string, unknown> };

/** The element's own animation, or null when it has none or it can't be read. */
export function readBuildStep(element: WithCustomData): BuildStep | null {
	const result = buildStepSchema.safeParse(element.customData?.[BUILD_STEP_KEY]);
	return result.success ? result.data : null;
}

/** Returns the element's `customData` with the animation set, or removed when null. */
export function withBuildStep(
	element: WithCustomData,
	step: BuildStep | null,
): Record<string, unknown> {
	const { [BUILD_STEP_KEY]: _removed, ...rest } = element.customData ?? {};
	return step ? { ...rest, [BUILD_STEP_KEY]: step } : rest;
}
