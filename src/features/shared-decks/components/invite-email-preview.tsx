import { Field, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import { drawingName } from '@/features/drawing-files/lib/drawing-name';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';
import { SlideThumbnail } from '@/features/presentation/editor/components/slide-thumbnail';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { slideCountLabel } from '@/features/slide-library/lib/slide-count-label';
import { useShareDialogFileName } from '../hooks/use-share-dialog-file-name';
import { showSlidesInInvitesSetting } from '../settings/show-slides-in-invites-setting';

const SWITCH_ID = 'show-slides-in-invite';

/** What the invite email will show, and the switch that keeps the slides out of it. */
export function InviteEmailPreview() {
	const title = drawingName(useShareDialogFileName());
	const slides = usePresentationEditorStore((state) => state.slides);
	const { value: showsSlides, setValue: setShowsSlides } = useStoredSetting(
		showSlidesInInvitesSetting,
	);
	const shownSlides = slides.filter((slide) => !slide.settings.hidden);
	const [firstSlide] = shownSlides;

	if (!firstSlide) {
		return <p className="text-sm text-muted-foreground">They'll get an email from you.</p>;
	}
	return (
		<div className="flex flex-col gap-3 rounded-lg border p-3 text-sm">
			{showsSlides ? (
				<div className="flex items-center gap-3">
					<SlideThumbnail slide={firstSlide} className="w-28" />
					<div className="min-w-0">
						<p className="text-muted-foreground">Their email shows</p>
						<p className="truncate font-medium">{title}</p>
						<p className="text-muted-foreground">{slideCountLabel(shownSlides.length)}</p>
					</div>
				</div>
			) : (
				<p>Their email says you shared slides, without the title or a picture.</p>
			)}
			<Field orientation="horizontal">
				<FieldLabel htmlFor={SWITCH_ID} className="font-normal">
					Show the title and first slide
				</FieldLabel>
				<Switch id={SWITCH_ID} checked={showsSlides ?? false} onCheckedChange={setShowsSlides} />
			</Field>
			{showsSlides && (
				<p className="text-xs text-muted-foreground">
					Mexboard's server and mail services can read what's in the email. The slides themselves
					stay encrypted.
				</p>
			)}
		</div>
	);
}
