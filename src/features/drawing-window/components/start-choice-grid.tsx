import { ClipboardPaste, GitFork, type LucideIcon, Presentation, Square } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StartChoice } from '../lib/start-choices';

const CHOICES = [
	{ id: 'blank', icon: Square, title: 'Blank canvas', detail: 'Draw anything' },
	{ id: 'deck', icon: Presentation, title: 'Slide deck', detail: '16:9 slides, panel open' },
	{ id: 'flowchart', icon: GitFork, title: 'Flowchart', detail: 'Boxes that connect' },
	{
		id: 'clipboard',
		icon: ClipboardPaste,
		title: 'From your clipboard',
		detail: 'Text or a Mermaid diagram',
	},
] as const satisfies readonly {
	id: StartChoice;
	icon: LucideIcon;
	title: string;
	detail: string;
}[];

type StartChoiceGridProps = { disabled: boolean; onPick: (choice: StartChoice) => void };

/** What a new drawing can start as: blank, a slide deck, a flowchart or what's on the clipboard. */
export function StartChoiceGrid({ disabled, onPick }: StartChoiceGridProps) {
	return (
		<div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
			{CHOICES.map(({ id, icon: Icon, title, detail }) => (
				<button
					type="button"
					key={id}
					disabled={disabled}
					className={cn(
						'flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors',
						'hover:border-primary/60 hover:bg-accent focus-visible:border-primary disabled:opacity-60',
					)}
					onClick={() => onPick(id)}
				>
					<span className="mb-1 grid size-8 place-items-center rounded-lg bg-muted text-foreground">
						<Icon className="size-4" />
					</span>
					<span className="text-sm font-medium">{title}</span>
					<span className="text-xs text-muted-foreground">{detail}</span>
				</button>
			))}
		</div>
	);
}
