import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { create } from 'zustand';
import { buildDeck, type DeckSlide } from '../model/deck';

export type PresentationTab = 'slides' | 'animate' | 'notes';

/** What the drawing window's canvas shows, for placing badges over elements. */
export type EditorViewport = {
	scrollX: number;
	scrollY: number;
	zoom: number;
	offsetLeft: number;
	offsetTop: number;
};

export type EditorScene = {
	elements: readonly ExcalidrawElement[];
	files: BinaryFiles;
	theme: 'light' | 'dark';
	viewBackgroundColor: string;
};

type PresentationEditorState = EditorScene & {
	api: ExcalidrawImperativeAPI | null;
	/** Every frame as a slide, in deck order, hidden ones included. */
	slides: DeckSlide[];
	selectedElementIds: string[];
	viewport: EditorViewport;
	activeTab: PresentationTab;
	sidebarOpen: boolean;
	/** The slide last picked in the Slides tab. */
	pickedSlideId: string | null;
	/** The drawing's file name, or null while it is a new, unsaved drawing. */
	drawingFileName: string | null;
	setApi: (api: ExcalidrawImperativeAPI | null) => void;
	setScene: (scene: EditorScene) => void;
	setSelection: (ids: string[]) => void;
	setViewport: (viewport: EditorViewport) => void;
	setActiveTab: (tab: PresentationTab) => void;
	setSidebarOpen: (open: boolean) => void;
	pickSlide: (frameId: string | null) => void;
	setDrawingFileName: (fileName: string | null) => void;
};

export const usePresentationEditorStore = create<PresentationEditorState>()((set) => ({
	api: null,
	elements: [],
	files: {},
	theme: 'light',
	viewBackgroundColor: '#ffffff',
	slides: [],
	selectedElementIds: [],
	viewport: { scrollX: 0, scrollY: 0, zoom: 1, offsetLeft: 0, offsetTop: 0 },
	activeTab: 'slides',
	sidebarOpen: false,
	pickedSlideId: null,
	drawingFileName: null,
	setApi: (api) => set({ api }),
	setScene: (scene) => set({ ...scene, slides: buildDeck(scene.elements) }),
	setSelection: (selectedElementIds) => set({ selectedElementIds }),
	setViewport: (viewport) => set({ viewport }),
	setActiveTab: (activeTab) => set({ activeTab }),
	setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
	pickSlide: (pickedSlideId) => set({ pickedSlideId }),
	setDrawingFileName: (drawingFileName) => set({ drawingFileName }),
}));
