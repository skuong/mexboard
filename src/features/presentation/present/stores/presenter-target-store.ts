import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type PresenterTargetState = {
	targetMinutes: number | null;
	setTargetMinutes: (minutes: number | null) => void;
};

export const usePresenterTargetStore = create<PresenterTargetState>()(
	persist(
		(set) => ({
			targetMinutes: null,
			setTargetMinutes: (targetMinutes) => set({ targetMinutes }),
		}),
		{ name: 'mexboard-presenter-target' },
	),
);
