import { create } from 'zustand';

export type ReasonForLeaving =
	| 'computer-removed'
	| 'account-deleted-here'
	| 'account-deleted-elsewhere';

type LeftAccountState = {
	reason: ReasonForLeaving | null;
	showReason: (reason: ReasonForLeaving) => void;
	dismiss: () => void;
};

export const useLeftAccountStore = create<LeftAccountState>()((set) => ({
	reason: null,
	showReason: (reason) => set({ reason }),
	dismiss: () => set({ reason: null }),
}));
