import { create } from 'zustand';

export type SaveStatus = 'unnamed' | 'saved' | 'edited' | 'saving' | 'failed';

type NamingProblem = string;

export type DrawingWindowActions = {
	openDrawing: (fileName: string | null) => void;
	nameDrawing: (name: string) => Promise<NamingProblem | null>;
	save: () => void;
	askForName: () => void;
};

type DrawingWindowState = {
	saveStatus: SaveStatus;
	startCardOpen: boolean;
	actions: DrawingWindowActions | null;
	setSaveStatus: (status: SaveStatus) => void;
	setStartCardOpen: (open: boolean) => void;
	setActions: (actions: DrawingWindowActions | null) => void;
};

export const useDrawingWindowStore = create<DrawingWindowState>()((set) => ({
	saveStatus: 'unnamed',
	startCardOpen: false,
	actions: null,
	setSaveStatus: (saveStatus) => set({ saveStatus }),
	setStartCardOpen: (startCardOpen) => set({ startCardOpen }),
	setActions: (actions) => set({ actions }),
}));
