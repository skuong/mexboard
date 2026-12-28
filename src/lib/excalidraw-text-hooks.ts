import type { ComponentType } from 'react';

type FontMetadata = {
	metrics: { unitsPerEm: number; ascender: number; descender: number; lineHeight: number };
	/** The font comes from the computer, so Excalidraw has no file of it to load. */
	local: true;
};

type ExcalidrawFontRegistry = {
	registered: Map<number, { metadata: FontMetadata; fontFaces: [] }>;
};

export type FontMenuProps = {
	isOpened: boolean;
	/** Null when the selected texts use different fonts. */
	selectedFontFamily: number | null;
	hoveredFontFamily: number | null;
	onSelect: (fontFamily: number) => void;
	/** Shows the selected text in the font until onLeave. */
	onHover: (fontFamily: number) => void;
	onLeave: () => void;
	onOpen: () => void;
	onClose: () => void;
};

type TextHooks = {
	/** The parts of a run without spaces that may go on separate lines. */
	splitWords: ((run: string) => string[]) | null;
	/** The smallest parts of a word that may be split when it is wider than its line. */
	splitLetters: ((word: string) => string[]) | null;
	FontMenu: ComponentType<FontMenuProps> | null;
};

/** The vite plugin `excalidraw-text-hooks` adds these to the package. */
declare module '@excalidraw/excalidraw' {
	export const textHooks: TextHooks;
	export const FontRegistry: ExcalidrawFontRegistry;
}
