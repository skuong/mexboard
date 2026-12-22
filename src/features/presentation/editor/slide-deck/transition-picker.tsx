import { ChevronDown } from 'lucide-react';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { DeckSlide } from '../../model/deck';
import { SLIDE_TRANSITIONS, type SlideTransition } from '../../model/slide-settings';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { TRANSITION_LABELS } from '../lib/option-labels';
import { updateSlideSettings } from '../lib/slide-edits';
import { TransitionGlyph } from './transition-glyph';

/** How the slide arrives, changed right under the slide. */
export function TransitionPicker({ slide }: { slide: DeckSlide }) {
	const api = usePresentationEditorStore((state) => state.api);
	if (!api) return null;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger className="flex h-8 items-center gap-1.5 rounded-md px-2 text-xs hover:bg-muted">
				<span className="text-muted-foreground">Arrives with</span>
				<TransitionGlyph transition={slide.settings.transition} />
				<ChevronDown className="size-3 text-muted-foreground" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="center" className="w-52">
				<DropdownMenuRadioGroup
					value={slide.settings.transition}
					onValueChange={(transition) =>
						updateSlideSettings(api, slide.frameId, { transition: transition as SlideTransition })
					}
				>
					{SLIDE_TRANSITIONS.map((transition) => (
						<DropdownMenuRadioItem key={transition} value={transition}>
							{TRANSITION_LABELS[transition]}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
