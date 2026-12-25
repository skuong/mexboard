import { create } from 'zustand';
import type { CommandId } from '../commands';

type ShortcutViewState = {
	/** The command a key ran last, which the key map names. */
	lastCommand: CommandId | null;
	changeKeysOpen: boolean;
	setLastCommand: (id: CommandId) => void;
	setChangeKeysOpen: (open: boolean) => void;
};

/** What this window shows about the keys. The keys themselves are a setting. */
export const useShortcutViewStore = create<ShortcutViewState>()((set) => ({
	lastCommand: null,
	changeKeysOpen: false,
	setLastCommand: (lastCommand) => set({ lastCommand }),
	setChangeKeysOpen: (changeKeysOpen) => set({ changeKeysOpen }),
}));
