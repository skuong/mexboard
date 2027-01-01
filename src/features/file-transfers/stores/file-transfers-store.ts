import { create } from 'zustand';
import type { FileTransfers } from '@/bindings';

type FileTransfersState = FileTransfers & {
	replace: (transfers: FileTransfers) => void;
};

export const useFileTransfersStore = create<FileTransfersState>()((set) => ({
	outgoing: [],
	incoming: [],
	replace: ({ outgoing, incoming }) => set({ outgoing, incoming }),
}));
