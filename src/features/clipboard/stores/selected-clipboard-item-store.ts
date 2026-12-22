import { create } from 'zustand';

type SelectedClipboardItemState = {
	/** The clip chosen with the arrow keys or the preview button, if any. */
	selectedId: number | null;
	select: (id: number) => void;
	clearSelection: () => void;
};

export const useSelectedClipboardItemStore = create<SelectedClipboardItemState>()((set) => ({
	selectedId: null,
	select: (id) => set({ selectedId: id }),
	clearSelection: () => set({ selectedId: null }),
}));
