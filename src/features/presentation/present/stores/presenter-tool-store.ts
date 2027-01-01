import { create } from 'zustand';

export type PresenterTool = 'pen' | 'zoom' | null;

type PresenterToolState = {
	tool: PresenterTool;
	overviewOpen: boolean;
	setTool: (tool: PresenterTool) => void;
	setOverviewOpen: (open: boolean) => void;
};

export const usePresenterToolStore = create<PresenterToolState>()((set) => ({
	tool: null,
	overviewOpen: false,
	setTool: (tool) => set({ tool }),
	setOverviewOpen: (overviewOpen) => set({ overviewOpen }),
}));
