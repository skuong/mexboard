import { type BuildStep, DEFAULT_BUILD_STEP } from '@/features/presentation/model/build-step';

export function clicksPerItem() {
	const stepIds = new Map<number, string>();
	return (item: number | undefined): BuildStep | null => {
		if (item === undefined) return null;
		const id = stepIds.get(item) ?? crypto.randomUUID();
		stepIds.set(item, id);
		return { ...DEFAULT_BUILD_STEP, effect: 'fade', id, order: item };
	};
}
