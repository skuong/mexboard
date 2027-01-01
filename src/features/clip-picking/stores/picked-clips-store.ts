import { create } from 'zustand';

type PickedClipsState = {
	pickedIds: number[];
	togglePick: (id: number) => void;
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

export const useIsPickingClips = () => usePickedClipsStore((state) => state.pickedIds.length > 0);

export const isPickingClips = () => usePickedClipsStore.getState().pickedIds.length > 0;
