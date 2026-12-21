import type { Editor } from '@tiptap/core';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { FormatButtonSpec } from '../lib/format-buttons';

type NotesToolbarButtonProps = { editor: Editor; button: FormatButtonSpec; pressed: boolean };

/** One formatting button; outlined while the cursor is in its format. */
export function NotesToolbarButton({ editor, button, pressed }: NotesToolbarButtonProps) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						variant={pressed ? 'outline' : 'ghost'}
						size="icon-sm"
						aria-label={button.label}
						aria-pressed={pressed}
						className={cn(pressed ? 'bg-background dark:bg-input/50' : 'text-muted-foreground')}
						// Keeps the selection in the notes while the button is pressed.
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => button.toggle(editor)}
					>
						<button.icon />
					</Button>
				}
			/>
			<TooltipContent side="top">{button.label}</TooltipContent>
		</Tooltip>
	);
}
