import { type RefObject, useMemo, useState } from 'react';
import { Combobox, ComboboxContent } from '@/components/ui/combobox';
import { hasKhmer } from '@/features/khmer-text/line-breaks';
import type { FontMenuProps } from '@/lib/excalidraw-text-hooks';
import { useFontPicking } from '../hooks/use-font-picking';
import { useInstalledFonts } from '../hooks/use-installed-fonts';
import { groupFonts } from '../lib/font-groups';
import { fontChoicesFor } from '../lib/fonts-in-drawing';
import { readOpenDrawing } from '../lib/open-drawing-text';
import { FontList } from './font-list';
import { FontSearch } from './font-search';
import { KhmerFilter } from './khmer-filter';
import { MissingFontNote } from './missing-font-note';

type OpenFontMenuProps = Omit<FontMenuProps, 'isOpened'> & {
	anchor: RefObject<HTMLElement | null>;
};

/** Base UI takes 'always', for results that arrive after the typing, but its types leave it out. */
const HIGHLIGHT_LATE_RESULTS_TOO = 'always' as unknown as boolean;

export function OpenFontMenu({ anchor, ...picking }: OpenFontMenuProps) {
	const { data: installed } = useInstalledFonts();
	// Read once, since previews change the drawing while the menu is open.
	const [drawing] = useState(readOpenDrawing);
	const [onlyKhmer, setOnlyKhmer] = useState(hasKhmer(drawing.selectedLine));
	const [query, setQuery] = useState('');
	const { pointAt, pick } = useFontPicking(picking);

	const inDrawing = useMemo(() => fontChoicesFor(drawing.fontIds, installed), [drawing, installed]);
	const groups = useMemo(
		() => groupFonts({ installed: installed ?? [], inDrawing, onlyKhmer, query }),
		[installed, inDrawing, onlyKhmer, query],
	);
	const fonts = groups.flatMap((group) => group.items);
	const selected = fonts.find((font) => font.id === picking.selectedFontFamily) ?? null;
	const missing = inDrawing.find((font) => font.missing && font.id === picking.selectedFontFamily);

	return (
		<Combobox
			open
			items={groups}
			filter={null}
			value={selected}
			inputValue={query}
			autoHighlight={query ? HIGHLIGHT_LATE_RESULTS_TOO : true}
			onInputValueChange={setQuery}
			onValueChange={pick}
			onItemHighlighted={pointAt}
			onOpenChange={(open, { event, reason }) => {
				const closesByItself = reason === 'item-press' || isOnFontButton(event.target);
				if (!open && !closesByItself) picking.onClose();
			}}
		>
			<ComboboxContent
				anchor={anchor}
				side="right"
				sideOffset={20}
				alignOffset={-60}
				className="properties-content h-112 w-80"
				aria-label="Fonts"
				finalFocus={() => canvasFocusTarget(anchor.current)}
			>
				{missing && <MissingFontNote family={missing.family} />}
				<FontSearch />
				{drawing.usesKhmer && <KhmerFilter onlyKhmer={onlyKhmer} onChange={setOnlyKhmer} />}
				<FontList drawing={drawing} onlyKhmer={onlyKhmer} query={query} />
			</ComboboxContent>
		</Combobox>
	);
}

/** Excalidraw's button closes the menu itself, and would open it again if it were closed here. */
const isOnFontButton = (target: EventTarget | null) =>
	target instanceof Element && target.closest('.FontPicker__container') !== null;

/** Back to the text being typed, or to the canvas so its shortcuts work again. */
function canvasFocusTarget(menuAnchor: HTMLElement | null) {
	const excalidraw = menuAnchor?.closest<HTMLElement>('.excalidraw') ?? null;
	return excalidraw?.querySelector<HTMLElement>('.excalidraw-wysiwyg') ?? excalidraw;
}
