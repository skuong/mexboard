import { ArrowLeft, type LucideIcon, X } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ClipActions } from '@/features/clip-preview/components/clip-actions';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { formatRelativeDate } from '@/utils/formatting';

type PreviewFrameProps = PropsWithChildren<{
	icon: LucideIcon;
	title: string;
	/** Switches for how the content shows, beside the close button. */
	tools?: ReactNode;
	/** Short facts about the clip, at the bottom left. */
	facts?: ReactNode;
	/** Buttons at the bottom right. Copy and Paste when left out. */
	actions?: ReactNode;
}>;

/** The pane's frame: what the clip is and where it came from, its content, then facts and actions. */
export function PreviewFrame({
	icon: Icon,
	title,
	tools,
	facts,
	actions,
	children,
}: PreviewFrameProps) {
	const item = useClipboardItem();
	const copiedWhen = formatRelativeDate(item.created_at);
	const origin = item.source_app
		? `From ${item.source_app} · ${copiedWhen}`
		: `Copied ${copiedWhen}`;

	return (
		<section aria-label="Clip preview" className="flex h-full min-w-0 flex-col">
			<header className="flex items-center gap-3 border-b px-4 py-3">
				<BackToListButton />
				<span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground">
					<Icon className="size-4" />
				</span>
				<div className="min-w-0 flex-1">
					<h2 className="truncate text-sm font-semibold">{title}</h2>
					<p className="truncate text-xs text-muted-foreground">{origin}</p>
				</div>
				{tools}
				<ClosePreviewButton />
			</header>

			<div className="min-h-0 flex-1 overflow-auto px-4 py-3">{children}</div>

			<footer className="flex items-center gap-3 border-t px-4 py-2.5">
				<div className="flex min-w-0 flex-1 flex-wrap gap-x-3 text-xs text-muted-foreground">
					{facts}
				</div>
				<div className="flex shrink-0 gap-2">{actions ?? <ClipActions />}</div>
			</footer>
		</section>
	);
}

function BackToListButton() {
	const { layout, close } = usePreviewPaneStore();
	if (layout !== 'over') return null;
	return (
		<Button
			variant="ghost"
			size="icon-sm"
			aria-label="Back to the list"
			onClick={() => void close()}
		>
			<ArrowLeft />
		</Button>
	);
}

function ClosePreviewButton() {
	const { layout, close } = usePreviewPaneStore();
	if (layout !== 'beside') return null;
	return (
		<Button variant="ghost" size="icon-sm" aria-label="Close preview" onClick={() => void close()}>
			<X />
		</Button>
	);
}
