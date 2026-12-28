import { useMemo } from 'react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import type { FontChoice } from '../lib/drawing-fonts';
import { isInstalledFontId } from '../lib/font-id';
import { fontChoicesFor, fontIdsIn } from '../lib/fonts-in-drawing';
import { useInstalledFonts } from './use-installed-fonts';

/** The fonts the open drawing uses that this computer doesn't have. */
export function useMissingFonts(): FontChoice[] {
	const elements = usePresentationEditorStore((state) => state.elements);
	const ids = useMemo(() => fontIdsIn(elements).filter(isInstalledFontId), [elements]);
	const { data: installed } = useInstalledFonts({ enabled: ids.length > 0 });
	return useMemo(
		() => fontChoicesFor(ids, installed).filter((font) => font.missing),
		[ids, installed],
	);
}
