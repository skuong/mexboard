import {
	type BuildEffect,
	type BuildStep,
	DEFAULT_BUILD_STEP,
} from '@/features/presentation/model/build-step';

export type ClickOrder = {
	item?: number;
	effect?: BuildEffect;
	isAfterShape?: boolean;
};

const SKETCH_MS = 700;
const FADE_MS = 400;
const WORDS_START_WHEN_MOSTLY_DRAWN = 0.7 * SKETCH_MS;

export function clicksPerItem() {
	const stepIds = new Map<string, string>();
	return ({ item, effect = 'fade', isAfterShape }: ClickOrder): BuildStep | null => {
		if (item === undefined) return null;
		const stepName = `${item} ${isAfterShape ? 'words' : effect}`;
		const id = stepIds.get(stepName) ?? crypto.randomUUID();
		stepIds.set(stepName, id);
		const step = { ...DEFAULT_BUILD_STEP, effect, id, order: item };
		if (isAfterShape) {
			return {
				...step,
				order: item + 0.5,
				trigger: 'withPrevious',
				delayMs: WORDS_START_WHEN_MOSTLY_DRAWN,
				durationMs: FADE_MS,
			};
		}
		return effect === 'sketchIn' ? { ...step, durationMs: SKETCH_MS } : step;
	};
}
