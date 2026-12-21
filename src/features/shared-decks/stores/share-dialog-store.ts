import { create } from 'zustand';

type ShareDialogState = {
	/** The drawing the dialog shares, or null while it is closed. */
	fileName: string | null;
	openDialog: (fileName: string) => void;
	closeDialog: () => void;
};

export const useShareDialogStore = create<ShareDialogState>()((set) => ({
	fileName: null,
	openDialog: (fileName) => set({ fileName }),
	closeDialog: () => set({ fileName: null }),
}));
