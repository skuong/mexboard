import { create } from 'zustand';

/** What the presenter's pointer does on the slide, besides the shared laser. */
export type PresenterTool = 'pen' | 'zoom' | null;

type PresenterToolState = {
	tool: PresenterTool;
	overviewOpen: boolean;
	setTool: (tool: PresenterTool) => void;
	setOverviewOpen: (open: boolean) => void;
};

/** Kept to the presenter's window: the room sees the ink and the zoom, not the tools. */
export const usePresenterToolStore = create<PresenterToolState>()((set) => ({
	tool: null,
	overviewOpen: false,
	setTool: (tool) => set({ tool }),
	setOverviewOpen: (overviewOpen) => set({ overviewOpen }),
}));
