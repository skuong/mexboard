import { create } from 'zustand';
import type { FileTransfers } from '@/bindings';

type FileTransfersState = FileTransfers & {
	/** Takes the newest list from Rust, which sends every transfer each time one changes. */
	replace: (transfers: FileTransfers) => void;
};

/** Transfers since Mexboard opened, newest first. Kept by Rust; this is the window's copy. */
export const useFileTransfersStore = create<FileTransfersState>()((set) => ({
	outgoing: [],
	incoming: [],
	replace: ({ outgoing, incoming }) => set({ outgoing, incoming }),
}));
