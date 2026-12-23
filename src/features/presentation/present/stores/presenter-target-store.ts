import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type PresenterTargetState = {
	/** How long the presenter means to talk, in minutes, or null for no target. */
	targetMinutes: number | null;
	setTargetMinutes: (minutes: number | null) => void;
};

/** Kept between presentations, since a speaker usually has the same slot. */
export const usePresenterTargetStore = create<PresenterTargetState>()(
	persist(
		(set) => ({
			targetMinutes: null,
			setTargetMinutes: (targetMinutes) => set({ targetMinutes }),
		}),
		{ name: 'mexboard-presenter-target' },
	),
);
