import { create } from 'zustand';

type SendFilesDialogState = {
	/** The files to send while the dialog is open, or null when it's closed. */
	paths: string[] | null;
	/** Devices picked before the dialog opened, such as from a clip's Send to menu. */
	initialDeviceIds: string[];
	/** Why a send from a menu didn't start, shown in the dialog. */
	error: string | null;
	open: (paths: string[], options?: { deviceIds?: string[]; error?: string }) => void;
	close: () => void;
};

export const useSendFilesDialogStore = create<SendFilesDialogState>()((set) => ({
	paths: null,
	initialDeviceIds: [],
	error: null,
	open: (paths, options) =>
		set({ paths, initialDeviceIds: options?.deviceIds ?? [], error: options?.error ?? null }),
	close: () => set({ paths: null, initialDeviceIds: [], error: null }),
}));
