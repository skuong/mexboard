import type { DrawnEffect, DrawnShape_Serialize, DrawnShapeKind } from '@/bindings';
import { type BuildStep, DEFAULT_BUILD_STEP } from '@/features/presentation/model/build-step';

type Stage = 'shapes' | 'lines' | 'words';
type StepInClick = { click: number; stage: Stage; effect: DrawnEffect };

const STAGES: readonly Stage[] = ['shapes', 'lines', 'words'];
const AFTER_OTHER_STEPS = 1000;
const STEPS_IN_A_CLICK = 100;
const DURATION_MS: Record<DrawnEffect, number> = {
	sketchIn: 700,
	fade: 400,
	rise: 500,
	zoom: 500,
	pop: 500,
	wipe: 600,
};
const WORDS_START_WHEN_MOSTLY_DRAWN = 0.7;

export function clickSteps(shapes: readonly DrawnShape_Serialize[]): (BuildStep | null)[] {
	const stepOf = ({ click, kind, effect }: DrawnShape_Serialize): StepInClick | null => {
		if (!click) return null;
		const stage = stageOf(kind);
		return { click, stage, effect: effect ?? (stage === 'lines' ? 'sketchIn' : 'fade') };
	};
	const nameOf = ({ click, stage, effect }: StepInClick) => `${click} ${stage} ${effect}`;
	const steps = shapes.map(stepOf);
	const inPlayingOrder = [...new Map(steps.flatMap((step) => (step ? [[nameOf(step), step]] : [])))]
		.map(([, step]) => step)
		.sort((a, b) => a.click - b.click || STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage));
	const buildSteps = new Map(
		inPlayingOrder.map((step, index) => [
			nameOf(step),
			buildStep(step, inPlayingOrder[index - 1], index),
		]),
	);
	return steps.map((step) => (step && buildSteps.get(nameOf(step))) ?? null);
}

export const clicksInDrawing = (shapes: readonly DrawnShape_Serialize[]) =>
	new Set(shapes.flatMap(({ click }) => click || [])).size;

export function stageOf(kind: DrawnShapeKind): Stage {
	if (kind === 'line' || kind === 'arrow') return 'lines';
	return kind === 'text' || kind === 'title' ? 'words' : 'shapes';
}

function buildStep(step: StepInClick, before: StepInClick | undefined, index: number): BuildStep {
	return {
		...DEFAULT_BUILD_STEP,
		...startAfter(before, step),
		id: crypto.randomUUID(),
		order: AFTER_OTHER_STEPS + step.click * STEPS_IN_A_CLICK + index,
		effect: step.effect,
		durationMs: DURATION_MS[step.effect],
	};
}

function startAfter(
	before: StepInClick | undefined,
	{ click, stage }: StepInClick,
): Pick<BuildStep, 'trigger' | 'delayMs'> {
	if (before?.click !== click) return { trigger: 'click', delayMs: 0 };
	if (before.stage === stage) return { trigger: 'withPrevious', delayMs: 0 };
	if (before.stage === 'lines') {
		const delayMs = Math.round(DURATION_MS[before.effect] * WORDS_START_WHEN_MOSTLY_DRAWN);
		return { trigger: 'withPrevious', delayMs };
	}
	return { trigger: 'afterPrevious', delayMs: 0 };
}
