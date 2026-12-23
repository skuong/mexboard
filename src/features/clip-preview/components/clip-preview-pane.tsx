import { ContentPreview } from '@/features/clip-preview/components/content-preview';
import { PreviewErrorBoundary } from '@/features/clip-preview/components/preview-error-boundary';
import { SecretPreview } from '@/features/clip-preview/components/secret-preview';
import { usePreviewLayout } from '@/features/clip-preview/hooks/use-preview-layout';
import { usePreviewedClip } from '@/features/clip-preview/hooks/use-previewed-clip';
import { usePreviewPaneStore } from '@/features/clip-preview/stores/preview-pane-store';
import { ClipboardItemContextProvider } from '@/features/clipboard/components/clipboard-item-context-provider';
import { cn } from '@/utils/cn';

/**
 * The selected clip in full: beside the list in the widened window, or over
 * the list when the window couldn't widen.
 */
export function ClipPreviewPane() {
	const isOpen = usePreviewPaneStore((state) => state.isOpen);
	const layout = usePreviewLayout();
	const { data: clip, isError } = usePreviewedClip();
	if (!isOpen) return null;

	return (
		<div
			className={cn(
				'bg-background text-foreground',
				layout === 'beside' ? 'min-w-0 flex-1 border-l' : 'absolute inset-0 z-20',
			)}
		>
			{isError && (
				<p className="p-6 text-sm text-muted-foreground">This clip is no longer in your history.</p>
			)}
			{clip && (
				<PreviewErrorBoundary key={clip.id}>
					<ClipboardItemContextProvider item={clip}>
						{clip.is_secret ? <SecretPreview /> : <ContentPreview />}
					</ClipboardItemContextProvider>
				</PreviewErrorBoundary>
			)}
		</div>
	);
}
