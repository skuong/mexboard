import { useTemplates } from '../hooks/use-templates';
import { openTemplateGallery } from '../stores/template-gallery-store';

const FANNED_COVER_TILTS = ['-5deg', '0deg', '5deg'];

/** The start card's way into the gallery, with the first covers fanned out like cards. */
export function StartFromTemplateButton({ disabled }: { disabled: boolean }) {
	const { data: templates = [] } = useTemplates();

	return (
		<button
			type="button"
			disabled={disabled}
			className="mt-2 flex w-full items-center justify-between gap-4 rounded-xl border p-3 text-left transition-colors hover:border-primary/60 hover:bg-accent focus-visible:border-primary disabled:opacity-60"
			onClick={openTemplateGallery}
		>
			<span className="grid gap-1">
				<span className="text-sm font-medium">Start from a template</span>
				<span className="text-xs text-muted-foreground">
					Finished presentations to make your own
				</span>
			</span>
			<span className="flex -space-x-6 pr-1">
				{templates.slice(0, FANNED_COVER_TILTS.length).map(({ id, coverUrl }, index) => (
					<img
						key={id}
						src={coverUrl}
						alt=""
						style={{ rotate: FANNED_COVER_TILTS[index] }}
						className="aspect-video w-18 rounded border object-cover"
					/>
				))}
			</span>
		</button>
	);
}
