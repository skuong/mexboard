import { create } from 'zustand';
import { type SelectionStep, stepSelection } from '@/features/clipboard/utils/step-selection';

type SelectedClipboardItemState = {
	selectedId: number | null;
	listedIds: number[];
	select: (id: number) => void;
	clearSelection: () => void;
	setListedIds: (ids: number[]) => void;
	stepSelection: (step: SelectionStep) => void;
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
