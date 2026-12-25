import { ChevronDown, Play, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useKeyLabels } from '@/features/drawing-shortcuts/settings/use-key-labels';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { startPresentation, startRehearsal } from '../lib/start-presentation';
import { TopBarLabel } from './top-bar-label';

/** Present from the first slide, or open the menu to start from this slide or rehearse. */
export function PresentButton() {
	const api = usePresentationEditorStore((state) => state.api);
	const hasSlides = usePresentationEditorStore((state) =>
		state.slides.some((slide) => !slide.settings.hidden),
	);
	const currentSlide = useCurrentSlide();
	const canStartHere = currentSlide !== null && !currentSlide.settings.hidden;
	const { keyLabel, withKey } = useKeyLabels();
	if (!api) return null;

	return (
		<div className="flex items-center">
			<Button
				size="sm"
				className="rounded-r-none"
				disabled={!hasSlides}
				title={
					hasSlides ? withKey('Present from the first slide', 'present') : 'Add a frame to present'
				}
				onClick={() => void startPresentation(api)}
			>
				<Play data-icon="inline-start" />
				<TopBarLabel>Present</TopBarLabel>
			</Button>
			<DropdownMenu>
				<DropdownMenuTrigger
					disabled={!hasSlides}
					aria-label="More ways to present"
					render={
						<Button
							size="sm"
							className="rounded-l-none border-l border-primary-foreground/20 px-1.5"
						/>
					}
				>
					<ChevronDown />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-72">
					<DropdownMenuItem onClick={() => void startPresentation(api)}>
						<Play />
						From the start
						<DropdownMenuShortcut>{keyLabel('present')}</DropdownMenuShortcut>
					</DropdownMenuItem>
					<DropdownMenuItem
						disabled={!canStartHere}
						onClick={() => currentSlide && void startPresentation(api, currentSlide.frameId)}
					>
						<Play />
						<span className="truncate">From “{currentSlide?.name ?? 'this slide'}”</span>
						<DropdownMenuShortcut>{keyLabel('presentHere')}</DropdownMenuShortcut>
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem onClick={() => void startRehearsal(api)}>
						<Timer />
						Rehearse with a timer
						<DropdownMenuShortcut>{keyLabel('rehearse')}</DropdownMenuShortcut>
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
