export type SelectionStep = 'next' | 'previous';

/**
 * The id one step away from `selectedId` in `ids`. With nothing selected,
 * either step starts at the top. Stops at the ends instead of wrapping.
 */
export function stepSelection(
	ids: readonly number[],
	selectedId: number | null,
	step: SelectionStep,
): number | null {
	if (ids.length === 0) return null;
	const index = selectedId === null ? -1 : ids.indexOf(selectedId);
	if (index === -1) return ids[0];
	const nextIndex = step === 'next' ? index + 1 : index - 1;
	return ids[Math.min(Math.max(nextIndex, 0), ids.length - 1)];
}
