import { create } from 'zustand';

type PublishedPanelState = {
	/** The published drawing the panel is about, or null while it is closed. */
	fileName: string | null;
	openPanel: (fileName: string) => void;
	closePanel: () => void;
};

/** The panel Share › Publish to slide library opens once a drawing is published. */
export const usePublishedPanelStore = create<PublishedPanelState>()((set) => ({
	fileName: null,
	openPanel: (fileName) => set({ fileName }),
	closePanel: () => set({ fileName: null }),
}));
