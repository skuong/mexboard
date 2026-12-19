import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { useExportDialogStore } from '../stores/export-dialog-store';
import { ExportFooter } from './export-footer';
import { ExportOptionsForm } from './export-options-form';
import { FormatList } from './format-list';
import { PagePreview } from './page-preview';

/** Exports the drawing's slides to a PDF, pictures, a web page or PowerPoint. */
export function ExportDialog() {
	const scene = useExportDialogStore((state) => state.scene);
	const closeDialog = useExportDialogStore((state) => state.closeDialog);
	const slideCount = scene?.slides.length ?? 0;

	return (
		<Dialog open={scene !== null} onOpenChange={(open) => !open && closeDialog()}>
			<DialogContent className="text-foreground sm:max-w-3xl">
				<DialogHeader>
					<DialogTitle>Export presentation</DialogTitle>
					<DialogDescription>
						{scene?.title} · {slideCount} {slideCount === 1 ? 'slide' : 'slides'}
					</DialogDescription>
				</DialogHeader>
				<div className="grid gap-4 sm:grid-cols-[15rem_1fr]">
					<FormatList />
					<div className="flex min-w-0 flex-col gap-4">
						<PagePreview />
						<ExportOptionsForm />
					</div>
				</div>
				<ExportFooter />
			</DialogContent>
		</Dialog>
	);
}
