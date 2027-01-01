import { create } from 'zustand';

type LibraryCopyState = {
	requestedDeckId: string | null;
	requestCopy: (deckId: string) => void;
	dismissRequest: () => void;
};

export const useLibraryCopyStore = create<LibraryCopyState>()((set) => ({
	requestedDeckId: null,
	requestCopy: (deckId) => set({ requestedDeckId: deckId }),
	dismissRequest: () => set({ requestedDeckId: null }),
}));
