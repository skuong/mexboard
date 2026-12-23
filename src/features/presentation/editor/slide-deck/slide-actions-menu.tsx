import { Copy, Eye, EyeOff, MoreHorizontal, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { DeckSlide } from '../../model/deck';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { duplicateSlide } from '../lib/duplicate-slide';
import { goToSlide } from '../lib/go-to-slide';
import { updateSlideSettings } from '../lib/slide-edits';
import { startPresentation } from '../lib/start-presentation';

/** The less frequent things to do with one slide, behind its "…" button. */
export function SlideActionsMenu({ slide }: { slide: DeckSlide }) {
	const api = usePresentationEditorStore((state) => state.api);
	const slides = usePresentationEditorStore((state) => state.slides);
	if (!api) return null;
	const { hidden } = slide.settings;

	const duplicate = () => {
		const copyId = duplicateSlide(api, slides, slide.frameId);
		if (copyId) goToSlide(api, copyId);
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				aria-label={`More for ${slide.name}`}
				render={<Button variant="ghost" size="icon-xs" className="text-muted-foreground" />}
			>
				<MoreHorizontal />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start" className="w-56">
				<DropdownMenuItem onClick={() => void startPresentation(api, slide.frameId)}>
					<Play />
					Present from here
				</DropdownMenuItem>
				<DropdownMenuItem onClick={duplicate}>
					<Copy />
					Duplicate slide
				</DropdownMenuItem>
				<DropdownMenuItem
					onClick={() => updateSlideSettings(api, slide.frameId, { hidden: !hidden })}
				>
					{hidden ? <Eye /> : <EyeOff />}
					{hidden ? 'Show when presenting' : 'Skip when presenting'}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
