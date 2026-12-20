import { create } from 'zustand';

/** What the Draw window lends to agent jobs about the drawing it shows. */
export type OpenDrawingSession = {
	fileName: string;
	/** Whether the person has changes they haven't saved. */
	hasUnsavedChanges: () => boolean;
	/** Saves the canvas to its file, as Ctrl+S does. False if it failed. */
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
