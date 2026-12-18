import type { BuildStep } from './build-step';

/** One animation step with the elements it moves and when it starts within its click. */
export type TimedStep = {
	step: BuildStep;
	elementIds: string[];
	startMs: number;
};

/**
 * The steps that one press of "next" plays. A slide's first click (index 0)
 * plays by itself when the slide appears and may have no steps.
 */
export type SlideClick = {
	steps: TimedStep[];
};

export type UntimedStep = Omit<TimedStep, 'startMs'>;

/** Splits a slide's steps, already in build order, into clicks and works out their timing. */
export function toSlideClicks(steps: readonly UntimedStep[]): SlideClick[] {
	const clicks: SlideClick[] = [{ steps: [] }];
	let previous: TimedStep | null = null;

	for (const { step, elementIds } of steps) {
		if (step.trigger === 'click') clicks.push({ steps: [] });
		const current = clicks[clicks.length - 1];
		const startMs = startTime(step, previous, current.steps.length === 0) + step.delayMs;
		const timed: TimedStep = { step, elementIds, startMs };
		current.steps.push(timed);
		previous = timed;
	}
	return clicks;
}

function startTime(step: BuildStep, previous: TimedStep | null, firstInClick: boolean) {
	if (firstInClick || !previous) return 0;
	if (step.trigger === 'afterPrevious') return previous.startMs + previous.step.durationMs;
	return previous.startMs;
}

/** How long a click takes from its first press until its last step ends. */
export function clickDurationMs(click: SlideClick): number {
	return click.steps.reduce(
		(longest, { startMs, step }) => Math.max(longest, startMs + step.durationMs),
		0,
	);
}
