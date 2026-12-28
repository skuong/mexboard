import { TriangleAlert } from 'lucide-react';
import type { Ref } from 'react';
import { useMissingFonts } from '../hooks/use-missing-fonts';
import { fontNameOf } from '../lib/fonts-in-drawing';

type CurrentFontNameProps = {
	/** Null when the selected texts use different fonts. */
	fontId: number | null;
	ref: Ref<HTMLDivElement>;
};

/** Names the font under Excalidraw's buttons, which show only a letter. */
export function CurrentFontName({ fontId, ref }: CurrentFontNameProps) {
	const missingFonts = useMissingFonts();
	const isMissing = missingFonts.some((font) => font.id === fontId);
	const name = fontId === null ? 'Several fonts' : (fontNameOf(fontId) ?? 'Unknown font');
	return (
		<div
			ref={ref}
			className="col-span-full mt-1.5 flex items-center gap-1.5 text-xs text-(--color-on-surface)"
		>
			{isMissing && (
				<TriangleAlert className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
			)}
			<span className="truncate">{name}</span>
			{isMissing && <span className="shrink-0 opacity-65">not installed</span>}
		</div>
	);
}
