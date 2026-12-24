import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { create } from 'zustand';
import { buildDeck, type DeckSlide } from '../model/deck';
import { isSameDeck } from '../model/same-deck';

export type PresentationTab = 'animate' | 'notes';

/** What the drawing window's canvas shows, for placing badges over elements. */
export type EditorViewport = {
	scrollX: number;
	scrollY: number;
	zoom: number;
	offsetLeft: number;
	offsetTop: number;
	/** The canvas size in screen pixels. */
	width: number;
	height: number;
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
	/** The slide being worked on, which useCurrentSlideTracking keeps up to date. */
	currentSlideId: string | null;
	/** The slide last picked in the slide rail or grid. */
	pickedSlideId: string | null;
	/** When it was picked, so the current slide can wait while the camera glides to it. */
	pickedAt: number;
	/** The drawing's file name, or null while it is a new, unsaved drawing. */
	drawingFileName: string | null;
	/** Whether every slide shows at once, as a grid over the canvas. */
	slideGridOpen: boolean;
	setApi: (api: ExcalidrawImperativeAPI | null) => void;
	setScene: (scene: EditorScene) => void;
	setSelection: (ids: string[]) => void;
	setViewport: (viewport: EditorViewport) => void;
	setActiveTab: (tab: PresentationTab) => void;
	setSidebarOpen: (open: boolean) => void;
	setCurrentSlideId: (frameId: string | null) => void;
	pickSlide: (frameId: string | null) => void;
	setDrawingFileName: (fileName: string | null) => void;
	setSlideGridOpen: (open: boolean) => void;
};

export const usePresentationEditorStore = create<PresentationEditorState>()((set) => ({
	api: null,
	elements: [],
	files: {},
	theme: 'light',
	viewBackgroundColor: '#ffffff',
	slides: [],
	selectedElementIds: [],
	viewport: { scrollX: 0, scrollY: 0, zoom: 1, offsetLeft: 0, offsetTop: 0, width: 0, height: 0 },
	activeTab: 'animate',
	sidebarOpen: false,
	currentSlideId: null,
	pickedSlideId: null,
	pickedAt: 0,
	drawingFileName: null,
	slideGridOpen: false,
	setApi: (api) => set({ api }),
	setScene: (scene) =>
		set((state) => {
			const deck = buildDeck(scene.elements);
			return { ...scene, slides: isSameDeck(deck, state.slides) ? state.slides : deck };
		}),
	setSelection: (selectedElementIds) => set({ selectedElementIds }),
	setViewport: (viewport) => set({ viewport }),
	setActiveTab: (activeTab) => set({ activeTab }),
	setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
	setCurrentSlideId: (currentSlideId) => set({ currentSlideId }),
	pickSlide: (pickedSlideId) => set({ pickedSlideId, pickedAt: Date.now() }),
	setDrawingFileName: (drawingFileName) => set({ drawingFileName }),
	setSlideGridOpen: (slideGridOpen) => set({ slideGridOpen }),
}));
