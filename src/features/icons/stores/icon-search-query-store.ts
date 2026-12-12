import { create } from 'zustand';

type IconSearchQueryState = {
	searchQuery: string;
	setSearchQuery: (query: string) => void;
};

export const useIconSearchQueryStore = create<IconSearchQueryState>()((set) => ({
	searchQuery: '',
	setSearchQuery: (query: string) => set({ searchQuery: query }),
}));
