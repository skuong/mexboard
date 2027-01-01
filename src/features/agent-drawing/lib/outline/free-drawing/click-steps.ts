import type { DrawnEffect, DrawnShape_Serialize } from '@/bindings';
import { type BuildStep, DEFAULT_BUILD_STEP } from '@/features/presentation/model/build-step';
import { type ClickStage, clickStageOf, STAGES_OF_A_CLICK } from './click-stage';

type Entrance = { click: number; stage: ClickStage; effect: DrawnEffect };
type StepStart = Pick<BuildStep, 'trigger' | 'delayMs'>;

const AFTER_THE_BULLETS = 1000;
const SHARE_OF_LINE_DRAWN_BEFORE_WORDS = 0.7;
const DURATION_MS: Record<DrawnEffect, number> = {
	sketchIn: 700,
	fade: 400,
	rise: 500,
	zoom: 500,
	pop: 500,
	wipe: 600,
};

export function clickSteps(shapes: readonly DrawnShape_Serialize[]): (BuildStep | null)[] {
	const entrances = shapes.map(entranceOf);
	const stepByName = new Map<string, BuildStep>();
	let previous: Entrance | undefined;
	for (const entrance of inPlayingOrder(entrances)) {
		const name = entranceName(entrance);
		if (stepByName.has(name)) continue;
		stepByName.set(name, {
			...DEFAULT_BUILD_STEP,
			...startAfter(previous, entrance),
			id: crypto.randomUUID(),
			order: AFTER_THE_BULLETS + stepByName.size,
			effect: entrance.effect,
			durationMs: DURATION_MS[entrance.effect],
		});
		previous = entrance;
	}
	return entrances.map((entrance) => entrance && (stepByName.get(entranceName(entrance)) ?? null));
}

export const clicksInDrawing = (shapes: readonly DrawnShape_Serialize[]) =>
	new Set(shapes.flatMap(({ click }) => click || [])).size;

function entranceOf({ click, kind, effect }: DrawnShape_Serialize): Entrance | null {
	if (!click) return null;
	const stage = clickStageOf(kind);
	return { click, stage, effect: effect ?? (stage === 'lines' ? 'sketchIn' : 'fade') };
}

const entranceName = ({ click, stage, effect }: Entrance) => `${click} ${stage} ${effect}`;

function inPlayingOrder(entrances: readonly (Entrance | null)[]): Entrance[] {
	const stagePlace = ({ stage }: Entrance) => STAGES_OF_A_CLICK.indexOf(stage);
	return entrances
		.flatMap((entrance) => entrance ?? [])
		.sort((a, b) => a.click - b.click || stagePlace(a) - stagePlace(b));
}

function startAfter(previous: Entrance | undefined, { click, stage }: Entrance): StepStart {
	if (previous?.click !== click) return { trigger: 'click', delayMs: 0 };
	if (previous.stage === stage) return { trigger: 'withPrevious', delayMs: 0 };
	if (previous.stage !== 'lines') return { trigger: 'afterPrevious', delayMs: 0 };
	const delayMs = Math.round(DURATION_MS[previous.effect] * SHARE_OF_LINE_DRAWN_BEFORE_WORDS);
	return { trigger: 'withPrevious', delayMs };
}
