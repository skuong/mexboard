import { create } from 'zustand';

type KeptColorsState = {
	keepsColors: boolean;
	setKeepsColors: (keepsColors: boolean) => void;
};

export const useKeptColorsStore = create<KeptColorsState>()((set) => ({
	keepsColors: false,
	setKeepsColors: (keepsColors) => set({ keepsColors }),
}));
