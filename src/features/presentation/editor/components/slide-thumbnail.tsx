import { cn } from '@/lib/utils';
import type { DeckSlide } from '../../model/deck';
import { useSlideThumbnail } from '../hooks/use-slide-thumbnail';

/** The slide drawn small, in its own shape, with a blank box while it draws. */
export function SlideThumbnail({ slide, className }: { slide: DeckSlide; className?: string }) {
	const markup = useSlideThumbnail(slide);
	const aspectRatio = `${Math.max(slide.rect.width, 1)} / ${Math.max(slide.rect.height, 1)}`;
	return (
		<div
			className={cn(
				'w-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted',
				className,
			)}
			style={{ aspectRatio }}
		>
			{markup && (
				// The markup comes from Excalidraw's own export of this drawing.
				// biome-ignore lint/security/noDangerouslySetInnerHtml: trusted export, see above.
				<div className="size-full" dangerouslySetInnerHTML={{ __html: markup }} />
			)}
		</div>
	);
}
