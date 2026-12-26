import { create } from 'zustand';

type SendFilesDialogState = {
	paths: string[] | null;
	/** Devices picked before the dialog opened, such as from a clip's Send to menu. */
	initialDeviceIds: string[];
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
