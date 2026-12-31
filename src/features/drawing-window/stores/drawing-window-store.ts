import { create } from 'zustand';

export type SaveStatus = 'unnamed' | 'saved' | 'edited' | 'saving' | 'failed';

export type DrawingWindowActions = {
	/** Opens a saved drawing in this window, or a new one for null. */
	openDrawing: (fileName: string | null) => void;
	/** Names a new drawing and saves it. Returns why it couldn't, or null. */
	nameDrawing: (name: string) => Promise<string | null>;
	/** Saves a named drawing, or asks for a name for an unnamed one. */
	save: () => void;
	/** Asks for a name for an unnamed drawing, then saves it. */
	askForName: () => void;
};

type DrawingWindowState = {
	saveStatus: SaveStatus;
	/** A new drawing that nothing has been drawn on yet, so the start card can show. */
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
