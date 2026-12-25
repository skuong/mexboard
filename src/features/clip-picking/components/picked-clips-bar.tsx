import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ClipSeparatorMenu } from '@/features/clip-picking/components/clip-separator-menu';
import { usePastePickedClips } from '@/features/clip-picking/hooks/use-paste-picked-clips';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';

/** How many clips are picked and what to do with them. Lies over the tab bar while picking. */
export function PickedClipsBar() {
	const pickedCount = usePickedClipsStore((state) => state.pickedIds.length);
	const clearPicks = usePickedClipsStore((state) => state.clearPicks);
	const pastePickedClips = usePastePickedClips();

	return (
		<div
			data-tauri-drag-region
			className="absolute inset-0 flex items-center gap-2 bg-background px-3 pb-3 select-none"
		>
			<Button
				variant="ghost"
				size="icon"
				aria-label="Stop selecting"
				title="Stop selecting (Esc)"
				className="text-muted-foreground"
				onClick={clearPicks}
			>
				<X />
			</Button>
			<p aria-live="polite" className="min-w-0 flex-1 truncate text-sm font-medium">
				{pickedCount} selected
			</p>
			<ClipSeparatorMenu />
			<Button onClick={pastePickedClips}>
				Paste <kbd className="font-sans text-xs font-normal opacity-70">Enter</kbd>
			</Button>
		</div>
	);
}
