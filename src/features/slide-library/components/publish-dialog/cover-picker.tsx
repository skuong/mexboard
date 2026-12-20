import { SlideThumbnail } from '@/features/presentation/editor/components/slide-thumbnail';
import { cn } from '@/lib/utils';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';

/** The cover shown large, and every slide below it to pick another. */
export function CoverPicker() {
	const slides = usePublishDialogStore((state) => state.scene?.slides ?? []);
	const coverSlideIndex = usePublishDialogStore((state) => state.form.coverSlideIndex);
	const updateForm = usePublishDialogStore((state) => state.updateForm);
	const cover = slides[coverSlideIndex] ?? slides[0];

	return (
		<div className="flex flex-col gap-2">
			<span className="text-sm font-medium">Cover</span>
			{cover && <SlideThumbnail slide={cover} className="w-full" />}
			<div className="grid max-h-40 grid-cols-4 gap-1.5 overflow-y-auto p-0.5">
				{slides.map((slide, index) => (
					<button
						key={slide.frameId}
						type="button"
						aria-label={`Use slide ${index + 1} as the cover`}
						aria-pressed={index === coverSlideIndex}
						onClick={() => updateForm({ coverSlideIndex: index })}
						className={cn(
							'rounded-md outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring',
							index === coverSlideIndex && 'ring-2 ring-primary',
						)}
					>
						<SlideThumbnail slide={slide} className="w-full" />
					</button>
				))}
			</div>
		</div>
	);
}
