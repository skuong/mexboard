import { create } from 'zustand';

type LibraryCopyState = {
	/** The deck a "Copy into Mexboard" link asked for, waiting for a yes in the app. */
	requestedDeckId: string | null;
	requestCopy: (deckId: string) => void;
	dismissRequest: () => void;
};

export const useLibraryCopyStore = create<LibraryCopyState>()((set) => ({
	requestedDeckId: null,
	requestCopy: (deckId) => set({ requestedDeckId: deckId }),
	dismissRequest: () => set({ requestedDeckId: null }),
}));
