import { create } from 'zustand';

type ClipboardSearchQueryState = {
	/** Exactly what is in the search box, updated on every keystroke. */
	typedQuery: string;
	/** The query the list searches with. Follows `typedQuery` after a short pause. */
	searchQuery: string;
	setTypedQuery: (query: string) => void;
	setSearchQuery: (query: string) => void;
	clearSearch: () => void;
};

export const useClipboardSearchQueryStore = create<ClipboardSearchQueryState>()((set) => ({
	typedQuery: '',
	searchQuery: '',
	setTypedQuery: (query: string) => set({ typedQuery: query }),
	setSearchQuery: (query: string) => set({ searchQuery: query }),
	clearSearch: () => set({ typedQuery: '', searchQuery: '' }),
}));
