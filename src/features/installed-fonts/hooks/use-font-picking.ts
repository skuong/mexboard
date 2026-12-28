import { useEffect, useRef } from 'react';
import type { FontMenuProps } from '@/lib/excalidraw-text-hooks';
import { addFontToExcalidraw } from '../lib/add-font-to-excalidraw';
import type { FontChoice } from '../lib/drawing-fonts';
import { isInstalledFontId } from '../lib/font-id';

type FontPickingProps = Omit<FontMenuProps, 'isOpened' | 'hoveredFontFamily'>;

/** Shows the selected text in the font someone points at, until they pick one or leave. */
export function useFontPicking({
	selectedFontFamily,
	onHover,
	onLeave,
	onSelect,
	onOpen,
	onClose,
}: FontPickingProps) {
	const pointedAtRef = useRef<FontChoice | null>(null);

	// Excalidraw remembers the text's own font on open, and puts it back on close.
	// biome-ignore lint/correctness/useExhaustiveDependencies: it goes by when the menu opens and closes
	useEffect(() => {
		onOpen();
		return () => {
			pointedAtRef.current = null;
			onClose();
		};
	}, []);

	const pointAt = async (font: FontChoice | undefined) => {
		const isPreviewing = pointedAtRef.current !== null;
		pointedAtRef.current = font && font.id !== selectedFontFamily ? font : null;
		if (pointedAtRef.current === null) {
			if (isPreviewing) onLeave();
			return;
		}
		const id = await usableFontId(pointedAtRef.current);
		if (pointedAtRef.current?.id === id) onHover(id);
	};

	const pick = async (font: FontChoice | null) => {
		if (font) onSelect(await usableFontId(font));
	};

	return { pointAt, pick };
}

const usableFontId = async (font: FontChoice) =>
	isInstalledFontId(font.id) ? addFontToExcalidraw(font) : font.id;
