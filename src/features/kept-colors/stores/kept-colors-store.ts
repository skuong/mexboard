import { create } from 'zustand';

type KeptColorsState = {
	/** Whether the open drawing shows the colors it was drawn in, in dark theme too. */
	keepsColors: boolean;
	setKeepsColors: (keepsColors: boolean) => void;
};

export const useKeptColorsStore = create<KeptColorsState>()((set) => ({
	keepsColors: false,
	setKeepsColors: (keepsColors) => set({ keepsColors }),
}));
