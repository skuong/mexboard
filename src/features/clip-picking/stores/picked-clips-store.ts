import { create } from 'zustand';

type PickedClipsState = {
	/** The clips to paste together, in the order the user picked them. */
	pickedIds: number[];
	togglePick: (id: number) => void;
	/** Picks these clips too. Ones already picked keep their place. */
	addPicks: (ids: number[]) => void;
	removePick: (id: number) => void;
	clearPicks: () => void;
};

export const usePickedClipsStore = create<PickedClipsState>()((set) => ({
	pickedIds: [],
	togglePick: (id) =>
		set(({ pickedIds }) => ({
			pickedIds: pickedIds.includes(id)
				? pickedIds.filter((pickedId) => pickedId !== id)
				: [...pickedIds, id],
		})),
	addPicks: (ids) =>
		set(({ pickedIds }) => ({
			pickedIds: [...pickedIds, ...ids.filter((id) => !pickedIds.includes(id))],
		})),
	removePick: (id) =>
		set(({ pickedIds }) => ({ pickedIds: pickedIds.filter((pickedId) => pickedId !== id) })),
	clearPicks: () => set({ pickedIds: [] }),
}));

/** While any clip is picked, every clip shows a checkbox and pressing one picks it. */
export const useIsPickingClips = () => usePickedClipsStore((state) => state.pickedIds.length > 0);

export const isPickingClips = () => usePickedClipsStore.getState().pickedIds.length > 0;
