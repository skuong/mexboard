import type { ComponentType } from 'react';

type FontMetadata = {
	metrics: { unitsPerEm: number; ascender: number; descender: number; lineHeight: number };
	local: true;
};

type ExcalidrawFontRegistry = {
	registered: Map<number, { metadata: FontMetadata; fontFaces: [] }>;
};

export type FontMenuProps = {
	isOpened: boolean;
	selectedFontFamily: number | null;
	hoveredFontFamily: number | null;
	onSelect: (fontFamily: number) => void;
	onHover: (fontFamily: number) => void;
	onLeave: () => void;
	onOpen: () => void;
	onClose: () => void;
};

type TextHooks = {
	splitWords: ((run: string) => string[]) | null;
	splitLetters: ((word: string) => string[]) | null;
	FontMenu: ComponentType<FontMenuProps> | null;
};

declare module '@excalidraw/excalidraw' {
	export const textHooks: TextHooks;
	export const FontRegistry: ExcalidrawFontRegistry;
}
