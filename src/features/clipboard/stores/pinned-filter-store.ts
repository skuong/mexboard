import { create } from 'zustand';

type PinnedFilterState = {
	/** Whether the clipboard list, and its search, show pinned clips only. */
	isPinnedOnly: boolean;
	setPinnedOnly: (isPinnedOnly: boolean) => void;
	togglePinnedOnly: () => void;
};

export const usePinnedFilterStore = create<PinnedFilterState>()((set) => ({
	isPinnedOnly: false,
	setPinnedOnly: (isPinnedOnly) => set({ isPinnedOnly }),
	togglePinnedOnly: () => set((state) => ({ isPinnedOnly: !state.isPinnedOnly })),
}));
