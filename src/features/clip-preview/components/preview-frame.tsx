import { ArrowLeft, type LucideIcon, X } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ClipActions } from '@/features/clip-preview/components/clip-actions';
import { usePreviewLayout } from '@/features/clip-preview/hooks/use-preview-layout';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { clipTimestampToDate } from '@/features/clipboard/utils/clip-timestamp';
import { formatTime } from '@/utils/formatting';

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
	const origin = describeOrigin(item.source_app, clipTimestampToDate(item.created_at));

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

/** "From Firefox · 2 minutes ago", or as much of it as is known. */
function describeOrigin(sourceApp: string | null, copiedAt: Date | null): string {
	const copiedWhen = copiedAt ? formatTime(copiedAt) : null;
	if (sourceApp && copiedWhen) return `From ${sourceApp} · ${copiedWhen}`;
	if (sourceApp) return `From ${sourceApp}`;
	return copiedWhen ? `Copied ${copiedWhen}` : 'Copied';
}

function BackToListButton() {
	const close = usePreviewPaneStore((state) => state.close);
	const layout = usePreviewLayout();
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
	const close = usePreviewPaneStore((state) => state.close);
	const layout = usePreviewLayout();
	if (layout !== 'beside') return null;
	return (
		<Button variant="ghost" size="icon-sm" aria-label="Close preview" onClick={() => void close()}>
			<X />
		</Button>
	);
}
