import { z } from 'zod';
import { EASINGS, type Easing, SETTLING_EASINGS } from './easing';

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
	easing: Easing;
	exit: BuildExit;
};

export const DEFAULT_BUILD_STEP: Omit<BuildStep, 'id' | 'order'> = {
	trigger: 'click',
	effect: 'sketchIn',
	durationMs: 800,
	delayMs: 0,
	easing: 'automatic',
	exit: 'stay',
};

const buildStepSchema = z.object({
	id: z.string().min(1),
	order: z.number().catch(0),
	trigger: z.enum(BUILD_TRIGGERS).catch(DEFAULT_BUILD_STEP.trigger),
	effect: z.enum(BUILD_EFFECTS).catch(DEFAULT_BUILD_STEP.effect),
	durationMs: z.number().min(0).max(10000).catch(DEFAULT_BUILD_STEP.durationMs),
	delayMs: z.number().min(0).max(10000).catch(DEFAULT_BUILD_STEP.delayMs),
	easing: z.enum(EASINGS).catch(DEFAULT_BUILD_STEP.easing),
	exit: z.enum(BUILD_EXITS).catch(DEFAULT_BUILD_STEP.exit),
});

const EFFECTS_THAT_CAN_SPRING: readonly BuildEffect[] = ['rise', 'zoom', 'pop'];

export function easingsForEffect(effect: BuildEffect): readonly Easing[] {
	return EFFECTS_THAT_CAN_SPRING.includes(effect) ? EASINGS : SETTLING_EASINGS;
}

type WithCustomData = { customData?: Record<string, unknown> };

export function readBuildStep(element: WithCustomData): BuildStep | null {
	const result = buildStepSchema.safeParse(element.customData?.[BUILD_STEP_KEY]);
	if (!result.success) return null;
	const step = result.data;
	const easing = easingsForEffect(step.effect).includes(step.easing) ? step.easing : 'automatic';
	return { ...step, easing };
}

export function withBuildStep(
	element: WithCustomData,
	step: BuildStep | null,
): Record<string, unknown> {
	const { [BUILD_STEP_KEY]: _removed, ...rest } = element.customData ?? {};
	return step ? { ...rest, [BUILD_STEP_KEY]: step } : rest;
}
