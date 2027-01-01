import { cn } from 'cn';
import { FieldTitle } from '@/components/ui/field';
import { SlideThumbnail } from '@/features/presentation/editor/components/slide-thumbnail';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';

export function CoverPicker() {
	const slides = usePublishDialogStore((state) => state.scene?.slides ?? []);
	const coverSlideIndex = usePublishDialogStore((state) => state.form.coverSlideIndex);
	const updateForm = usePublishDialogStore((state) => state.updateForm);
	const cover = slides[coverSlideIndex] ?? slides[0];

	return (
		<div className="flex flex-col gap-3">
			<FieldTitle>Cover</FieldTitle>
			{cover && <SlideThumbnail slide={cover} className="w-full" />}
			<div className="-m-1 grid min-h-24 flex-1 grid-cols-4 content-start gap-2 overflow-y-auto p-1">
				{slides.map((slide, index) => (
					<button
						key={slide.frameId}
						type="button"
						aria-label={`Use slide ${index + 1} as the cover`}
						aria-pressed={index === coverSlideIndex}
						onClick={() => updateForm({ coverSlideIndex: index })}
						className={cn(
							'rounded-md outline-none ring-offset-2 ring-offset-popover focus-visible:ring-2 focus-visible:ring-ring',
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
