import { useHotkeys } from '@tanstack/react-hotkeys';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDeckPlayer } from '../hooks/use-deck-player';
import type { Template } from '../lib/templates-api';

const CONTROL_STYLES = 'text-white hover:bg-white/15 hover:text-white';

export function TemplatePlayer({ template }: { template: Template }) {
	const { frameRef, slide, sendCommand } = useDeckPlayer();
	const showPrevious = () => sendCommand('previous');
	const showNext = () => sendCommand('next');
	useHotkeys(
		[
			{ hotkey: 'ArrowLeft', callback: showPrevious },
			{ hotkey: 'ArrowRight', callback: showNext },
		],
		// The dialog keeps arrow keys to itself, so they are caught on their way down to it.
		{ capture: true },
	);

	return (
		<div className="overflow-hidden rounded-2xl bg-[#161616] text-white shadow-2xl">
			<iframe
				ref={frameRef}
				src={template.playerUrl}
				title={template.title}
				sandbox="allow-scripts"
				referrerPolicy="no-referrer"
				className="block aspect-video w-full"
			/>
			<div className="flex items-center justify-center gap-1 p-1.5">
				<Button
					variant="ghost"
					size="icon-lg"
					className={CONTROL_STYLES}
					aria-label="Previous slide"
					onClick={showPrevious}
				>
					<ChevronLeft />
				</Button>
				<span className="min-w-16 text-center text-sm tabular-nums" aria-live="polite">
					{slide} / {template.slideCount}
				</span>
				<Button
					variant="ghost"
					size="icon-lg"
					className={CONTROL_STYLES}
					aria-label="Next slide"
					onClick={showNext}
				>
					<ChevronRight />
				</Button>
			</div>
		</div>
	);
}
