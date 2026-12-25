import { create } from 'zustand';
import { type SelectionStep, stepSelection } from '@/features/clipboard/utils/step-selection';

type SelectedClipboardItemState = {
	/** The clip chosen with the keyboard or the preview button, if any. */
	selectedId: number | null;
	/** The ids of the clips the list shows, top to bottom. Keyboard selection moves through them. */
	listedIds: number[];
	select: (id: number) => void;
	clearSelection: () => void;
	setListedIds: (ids: number[]) => void;
	stepSelection: (step: SelectionStep) => void;
	/** The clip that Enter pastes: the selected one, or the top one when no listed clip is selected. */
	getSelectedOrFirstId: () => number | null;
};

export const useSelectedClipboardItemStore = create<SelectedClipboardItemState>()((set, get) => ({
	selectedId: null,
	listedIds: [],
	select: (id) => set({ selectedId: id }),
	clearSelection: () => set({ selectedId: null }),
	setListedIds: (ids) => set({ listedIds: ids }),
	stepSelection: (step) => {
		const { listedIds, selectedId } = get();
		const nextId = stepSelection(listedIds, selectedId, step);
		if (nextId !== null) set({ selectedId: nextId });
	},
	getSelectedOrFirstId: () => {
		const { listedIds, selectedId } = get();
		const isSelectionListed = selectedId !== null && listedIds.includes(selectedId);
		return isSelectionListed ? selectedId : (listedIds[0] ?? null);
	},
}));
