import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import type { Template } from '../lib/templates-api';
import { BoardDialogContent } from './board-dialog-content';
import { TemplatePreview } from './template-preview';

/** The slide library's angles on mexboard.com, so covers look pinned by hand. */
const TILTS = ['-2deg', '1.4deg', '-0.8deg', '2deg', '1deg', '-1.6deg', '0.6deg', '-2.2deg'];

type PinnedTemplateCardProps = { template: Template; index: number };

/** Opens the template's preview over the gallery. Closing that comes back to this card. */
export function PinnedTemplateCard({ template, index }: PinnedTemplateCardProps) {
	const { title, field, slideCount, coverUrl } = template;
	return (
		<Dialog>
			<DialogTrigger
				style={{ rotate: TILTS[index % TILTS.length] }}
				className="group grid w-full gap-1 rounded-xl border bg-card p-2 pb-3 text-left shadow-lg outline-none transition-[rotate,translate,box-shadow] duration-200 hover:-translate-y-1 hover:rotate-0! hover:shadow-2xl focus-visible:rotate-0! focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none"
			>
				<span className="relative mb-1 block aspect-video overflow-hidden rounded-lg bg-muted">
					<img src={coverUrl} alt="" loading="lazy" className="size-full object-cover" />
					<span className="absolute right-2 bottom-2 rounded-md bg-black/65 px-1.5 py-0.5 text-xs font-bold text-white">
						{slideCount} slides
					</span>
				</span>
				<span className="px-1 text-[15px] leading-snug font-bold group-hover:underline group-hover:underline-offset-4">
					{title}
				</span>
				<span className="px-1 text-sm text-muted-foreground">{field}</span>
			</DialogTrigger>
			<BoardDialogContent>
				<TemplatePreview template={template} />
			</BoardDialogContent>
		</Dialog>
	);
}
