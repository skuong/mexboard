import { create } from 'zustand';
import type { KeyRequestPrompt, SyncEncryptionStatus } from '@/bindings';

type SyncEncryptionState = {
	status: SyncEncryptionStatus;
	/** New devices waiting for this computer to approve sharing the key. */
	keyRequestPrompts: KeyRequestPrompt[];
	/** True right after this computer turned encryption on for the account. */
	isFirstStartNoticeOpen: boolean;
	setStatus: (status: SyncEncryptionStatus) => void;
	addKeyRequestPrompt: (prompt: KeyRequestPrompt) => void;
	removeKeyRequestPrompt: (id: string) => void;
	replaceKeyRequestPrompts: (prompts: KeyRequestPrompt[]) => void;
	setFirstStartNoticeOpen: (isOpen: boolean) => void;
};

export const useSyncEncryptionStore = create<SyncEncryptionState>()((set) => ({
	status: { state: 'unknown' },
	keyRequestPrompts: [],
	isFirstStartNoticeOpen: false,
	setStatus: (status) => set({ status }),
	addKeyRequestPrompt: (prompt) =>
		set((state) => ({
			keyRequestPrompts: [...state.keyRequestPrompts.filter(({ id }) => id !== prompt.id), prompt],
		})),
	removeKeyRequestPrompt: (id) =>
		set((state) => ({
			keyRequestPrompts: state.keyRequestPrompts.filter((prompt) => prompt.id !== id),
		})),
	replaceKeyRequestPrompts: (keyRequestPrompts) => set({ keyRequestPrompts }),
	setFirstStartNoticeOpen: (isFirstStartNoticeOpen) => set({ isFirstStartNoticeOpen }),
}));
