import { useFormatForDisplay } from '@tanstack/react-hotkeys';
import { ChevronDown } from 'lucide-react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useClipSeparator } from '@/features/clip-picking/hooks/use-clip-separator';
import { CLIP_SEPARATOR_LABELS, CLIP_SEPARATORS } from '@/features/clip-picking/lib/clip-separator';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';
import { useHotkeysConfig } from '@/features/hotkey/hooks/use-hotkeys-config';

/** What goes between the picked clips, or pasting them one by one instead. */
export function ClipSeparatorMenu() {
	const { separator, setSeparator } = useClipSeparator();
	const { hotkeys } = useHotkeysConfig();
	const formatForDisplay = useFormatForDisplay();

	const label = CLIP_SEPARATOR_LABELS[separator];
	const lineUpPicks = () =>
		void commands.lineUpClipsToPaste(usePickedClipsStore.getState().pickedIds);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={<Button variant="outline" aria-label={`Between the clips: ${label}`} />}
			>
				{label}
				<ChevronDown data-icon="inline-end" className="text-muted-foreground" />
			</DropdownMenuTrigger>

			<DropdownMenuContent side="top" align="end" sideOffset={8} className="w-64">
				<DropdownMenuGroup>
					<DropdownMenuLabel>Between the clips</DropdownMenuLabel>
					<DropdownMenuRadioGroup value={separator} onValueChange={setSeparator}>
						{CLIP_SEPARATORS.map((choice) => (
							<DropdownMenuRadioItem key={choice} value={choice} closeOnClick>
								{CLIP_SEPARATOR_LABELS[choice]}
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuGroup>

				<DropdownMenuSeparator />

				<DropdownMenuGroup>
					<DropdownMenuItem onClick={lineUpPicks}>
						Paste one by one
						<DropdownMenuShortcut className="tracking-normal">
							{formatForDisplay(hotkeys.pasteHistoryInOrder)}
						</DropdownMenuShortcut>
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
