import { create } from 'zustand';

type HeldKeysState = {
	/** Places of the keys that are down now, such as `KeyD`. */
	codes: string[];
	press: (code: string) => void;
	release: (code: string) => void;
	releaseAll: () => void;
};

export const useHeldKeysStore = create<HeldKeysState>()((set) => ({
	codes: [],
	press: (code) =>
		set((state) => (state.codes.includes(code) ? state : { codes: [...state.codes, code] })),
	release: (code) => set(({ codes }) => ({ codes: codes.filter((held) => held !== code) })),
	releaseAll: () => set({ codes: [] }),
}));

export const isSpaceHeld = () => useHeldKeysStore.getState().codes.includes('Space');
