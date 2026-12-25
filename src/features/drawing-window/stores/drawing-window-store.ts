import { create } from 'zustand';

/** Where the drawing's save stands, shown beside its name. */
export type SaveStatus = 'unnamed' | 'saved' | 'edited' | 'saving' | 'failed';

/** What the drawing window can be asked to do from its menu, name chip and start card. */
export type DrawingWindowActions = {
	newDrawing: () => void;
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
