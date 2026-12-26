import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFiles, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { create } from 'zustand';
import { buildDeck, type DeckSlide } from '../model/deck';
import { isSameDeck } from '../model/same-deck';

export type PresentationPanelPart = 'animations' | 'notes';

export type EditorViewport = {
	scrollX: number;
	scrollY: number;
	zoom: number;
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
	sidebarOpen: boolean;
	/** The part of the open panel to bring into view, until the panel has done so. */
	panelPartToReveal: PresentationPanelPart | null;
	/** The slide being worked on, which useCurrentSlideTracking keeps up to date. */
	currentSlideId: string | null;
	pickedSlideId: string | null;
	/** When it was picked, so the current slide can wait while the camera glides to it. */
	pickedAt: number;
	/** The drawing's file name, or null while it is a new, unsaved drawing. */
	drawingFileName: string | null;
	slideGridOpen: boolean;
	setApi: (api: ExcalidrawImperativeAPI | null) => void;
	setScene: (scene: EditorScene) => void;
	setSelection: (ids: string[]) => void;
	setViewport: (viewport: EditorViewport) => void;
	setSidebarOpen: (open: boolean) => void;
	setPanelPartToReveal: (part: PresentationPanelPart | null) => void;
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
	viewport: { scrollX: 0, scrollY: 0, zoom: 1, width: 0, height: 0 },
	sidebarOpen: false,
	panelPartToReveal: null,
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
	setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
	setPanelPartToReveal: (panelPartToReveal) => set({ panelPartToReveal }),
	setCurrentSlideId: (currentSlideId) => set({ currentSlideId }),
	pickSlide: (pickedSlideId) => set({ pickedSlideId, pickedAt: Date.now() }),
	setDrawingFileName: (drawingFileName) => set({ drawingFileName }),
	setSlideGridOpen: (slideGridOpen) => set({ slideGridOpen }),
}));
