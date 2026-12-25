import { useRef } from 'react';
import { cn } from '@/lib/utils';
import type { DeckSlide } from '../../model/deck';
import { DARK_THEME_FILTER } from '../../player/lib/dark-theme-filter';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useSlideThumbnail } from '../hooks/use-slide-thumbnail';

/**
 * The slide drawn small, in its own shape, with a blank box while it draws.
 * It's a bitmap: as SVG, every stroke on the slide is painted again whenever
 * the canvas beside it changes, which slows the pen down.
 */
export function SlideThumbnail({ slide, className }: { slide: DeckSlide; className?: string }) {
	const imageRef = useRef<HTMLImageElement>(null);
	const thumbnail = useSlideThumbnail(slide, imageRef);
	const isDark = usePresentationEditorStore((state) => state.theme === 'dark');
	const aspectRatio = `${Math.max(slide.rect.width, 1)} / ${Math.max(slide.rect.height, 1)}`;

	return (
		<div
			className={cn(
				'w-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted',
				className,
			)}
			style={{ aspectRatio }}
		>
			<img
				ref={imageRef}
				src={thumbnail}
				alt=""
				draggable={false}
				className="block size-full"
				style={{ filter: isDark ? DARK_THEME_FILTER : undefined }}
			/>
		</div>
	);
}
