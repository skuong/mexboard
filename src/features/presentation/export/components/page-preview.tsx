import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePageSvg } from '../hooks/use-page-svg';
import { usePreviewPages } from '../hooks/use-preview-pages';
import { FORMAT_CAPABILITIES } from '../model/export-options';
import { useExportDialogStore } from '../stores/export-dialog-store';

/** The export's pages one at a time, as they will look, with arrows to look through them. */
export function PagePreview() {
	const scene = useExportDialogStore((state) => state.scene);
	const { format, background } = useExportDialogStore((state) => state.options);
	const index = useExportDialogStore((state) => state.previewPageIndex);
	const showPreviewPage = useExportDialogStore((state) => state.showPreviewPage);
	const pages = usePreviewPages();
	const page = pages[index];
	const svgContainer = usePageSvg(scene, page, background);
	const pageWord = FORMAT_CAPABILITIES[format].hasPages ? 'Page' : 'Slide';

	return (
		<div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40 p-4">
			<div ref={svgContainer} className="size-full" />
			{pages.length > 1 && (
				<div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full border border-border bg-background px-1 text-xs text-foreground">
					<Button
						variant="ghost"
						size="icon-xs"
						aria-label={`Previous ${pageWord.toLowerCase()}`}
						disabled={index === 0}
						onClick={() => showPreviewPage(index - 1)}
					>
						<ChevronLeft />
					</Button>
					<span aria-live="polite">
						{pageWord} {index + 1} of {pages.length}
					</span>
					<Button
						variant="ghost"
						size="icon-xs"
						aria-label={`Next ${pageWord.toLowerCase()}`}
						disabled={index === pages.length - 1}
						onClick={() => showPreviewPage(index + 1)}
					>
						<ChevronRight />
					</Button>
				</div>
			)}
		</div>
	);
}
