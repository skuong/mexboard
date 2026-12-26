import { create } from 'zustand';

export type OpenDrawingSession = {
	fileName: string;
	hasUnsavedChanges: () => boolean;
	/** Resolves to false when saving failed. */
	save: () => Promise<boolean>;
};

type OpenDrawingState = {
	session: OpenDrawingSession | null;
	setSession: (session: OpenDrawingSession | null) => void;
};

export const useOpenDrawingStore = create<OpenDrawingState>()((set) => ({
	session: null,
	setSession: (session) => set({ session }),
}));
