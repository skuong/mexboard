import type { DrawnShapeKind } from '@/bindings';

export const STAGES_OF_A_CLICK = ['shapes', 'lines', 'words'] as const;
export type ClickStage = (typeof STAGES_OF_A_CLICK)[number];

export function clickStageOf(kind: DrawnShapeKind): ClickStage {
	if (kind === 'line' || kind === 'arrow') return 'lines';
	return kind === 'text' || kind === 'title' ? 'words' : 'shapes';
}
