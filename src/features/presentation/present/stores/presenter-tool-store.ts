import { create } from 'zustand';

/** What the presenter's pointer does on the slide, besides the shared laser. */
export type PresenterTool = 'pen' | 'zoom' | null;

type PresenterToolState = {
	tool: PresenterTool;
	setTool: (tool: PresenterTool) => void;
};

/** Kept to the presenter's window: the room sees the ink and the zoom, not the tool. */
export const usePresenterToolStore = create<PresenterToolState>()((set) => ({
	tool: null,
	setTool: (tool) => set({ tool }),
}));
