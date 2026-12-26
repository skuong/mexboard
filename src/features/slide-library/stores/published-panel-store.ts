import { create } from 'zustand';

type PublishedPanelState = {
	fileName: string | null;
	openPanel: (fileName: string) => void;
	closePanel: () => void;
};

export const usePublishedPanelStore = create<PublishedPanelState>()((set) => ({
	fileName: null,
	openPanel: (fileName) => set({ fileName }),
	closePanel: () => set({ fileName: null }),
}));
