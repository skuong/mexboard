import { idsBetween } from '@/features/clip-picking/lib/ids-between';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';
import { useSelectedClipboardItemStore } from '@/features/clipboard/stores/selected-clipboard-item-store';
import type { SelectionStep } from '@/features/clipboard/utils/step-selection';

/** Picks or unpicks a clip and moves the keyboard selection to it. */
export function togglePick(id: number): void {
	useSelectedClipboardItemStore.getState().select(id);
	usePickedClipsStore.getState().togglePick(id);
}

/** Picks or unpicks the selected clip, or the top one when none is selected. */
export function toggleCurrentPick(): void {
	const id = useSelectedClipboardItemStore.getState().getSelectedOrFirstId();
	if (id !== null) togglePick(id);
}

/** Picks every clip from the selected one to this one. */
export function pickUpTo(id: number): void {
	const { listedIds, selectedId, select } = useSelectedClipboardItemStore.getState();
	usePickedClipsStore.getState().addPicks(idsBetween(listedIds, selectedId, id));
	select(id);
}

/** Moves the keyboard selection one clip and picks both the clip it left and the one it reached. */
export function pickWhileStepping(step: SelectionStep): void {
	const { selectedId, stepSelection } = useSelectedClipboardItemStore.getState();
	stepSelection(step);
	const reachedId = useSelectedClipboardItemStore.getState().selectedId;
	const { addPicks } = usePickedClipsStore.getState();
	addPicks([selectedId, reachedId].filter((id) => id !== null));
}
