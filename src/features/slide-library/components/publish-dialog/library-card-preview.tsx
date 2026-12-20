import { SlideThumbnail } from '@/features/presentation/editor/components/slide-thumbnail';
import { usePublicProfile } from '../../hooks/use-public-profile';
import { slideCountLabel } from '../../lib/slide-count-label';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';

/** The deck's card as people will see it in the library. */
export function LibraryCardPreview() {
	const slides = usePublishDialogStore((state) => state.scene?.slides ?? []);
	const form = usePublishDialogStore((state) => state.form);
	const { data: profile } = usePublicProfile();
	const handle = profile?.handle ?? form.handle;
	const cover = slides[form.coverSlideIndex] ?? slides[0];

	return (
		<div className="flex flex-col gap-2">
			<span className="text-sm font-medium">In the library</span>
			<div className="flex flex-col gap-2 rounded-xl border bg-card p-2 shadow-sm">
				{cover && <SlideThumbnail slide={cover} className="w-full" />}
				<div className="flex flex-col gap-0.5 px-1 pb-1">
					<span className="truncate text-sm font-medium">{form.title || 'Untitled deck'}</span>
					<span className="text-xs text-muted-foreground">
						@{handle} · {slideCountLabel(slides.length)}
					</span>
				</div>
			</div>
		</div>
	);
}
