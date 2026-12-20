import { create } from 'zustand';

/** Which drawings the Drawing tab lists: this account's own, or shared ones. */
export type DrawingListView = 'mine' | 'shared-with-me';

type DrawingListViewState = {
	view: DrawingListView;
	setView: (view: DrawingListView) => void;
};

export const useDrawingListViewStore = create<DrawingListViewState>()((set) => ({
	view: 'mine',
	setView: (view) => set({ view }),
}));
