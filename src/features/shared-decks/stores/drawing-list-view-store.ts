import { create } from 'zustand';

export type DrawingListView = 'mine' | 'shared-with-me';

type DrawingListViewState = {
	view: DrawingListView;
	setView: (view: DrawingListView) => void;
};

export const useDrawingListViewStore = create<DrawingListViewState>()((set) => ({
	view: 'mine',
	setView: (view) => set({ view }),
}));
