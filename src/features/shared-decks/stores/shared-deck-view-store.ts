import { create } from 'zustand';
import type { ShareRole } from '@/bindings';

export type OpenedSharedDeckInfo = {
	deckId: string;
	title: string;
	ownerName: string;
	role: ShareRole;
	version: number;
};

type SharedDeckViewState = {
	openedDeck: OpenedSharedDeckInfo | null;
	setOpenedDeck: (deck: OpenedSharedDeckInfo | null) => void;
};

export const useSharedDeckViewStore = create<SharedDeckViewState>()((set) => ({
	openedDeck: null,
	setOpenedDeck: (openedDeck) => set({ openedDeck }),
}));
