import { revealItemInDir } from '@tauri-apps/plugin-opener';
import { Download, FolderOpen, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import { usePreviewPages } from '../hooks/use-preview-pages';
import { useRunExport } from '../hooks/use-run-export';
import { FORMAT_LABELS } from '../lib/format-labels';
import { FORMAT_CAPABILITIES } from '../model/export-options';
import { type ExportStatus, useExportDialogStore } from '../stores/export-dialog-store';

/** What the export will make or has made, and the buttons to export or close. */
export function ExportFooter() {
	const format = useExportDialogStore((state) => state.options.format);
	const status = useExportDialogStore((state) => state.status);
	const pages = usePreviewPages();
	const runExport = useRunExport();
	const exporting = status.kind === 'exporting';

	return (
		<DialogFooter className="items-center justify-between border-t border-border pt-4">
			<div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
				<StatusLine
					status={status}
					pageCount={pages.length}
					hasPages={FORMAT_CAPABILITIES[format].hasPages}
				/>
			</div>
			<div className="flex shrink-0 gap-2">
				<DialogClose render={<Button variant="outline" />}>
					{status.kind === 'saved' ? 'Close' : 'Cancel'}
				</DialogClose>
				<Button disabled={exporting || pages.length === 0} onClick={() => void runExport()}>
					{exporting ? <Loader2 className="animate-spin" /> : <Download />}
					Export {FORMAT_LABELS[format].title}
				</Button>
			</div>
		</DialogFooter>
	);
}

type StatusLineProps = { status: ExportStatus; pageCount: number; hasPages: boolean };

function StatusLine({ status, pageCount, hasPages }: StatusLineProps) {
	switch (status.kind) {
		case 'exporting':
			return <span>Exporting…</span>;
		case 'failed':
			return <span className="text-destructive">{status.message}</span>;
		case 'saved':
			return (
				<>
					<span className="truncate">
						Saved to {folderNameOf(status.path)} as {fileNameOf(status.path)}
					</span>
					<Button variant="ghost" size="sm" onClick={() => void revealItemInDir(status.path)}>
						<FolderOpen />
						Show in folder
					</Button>
				</>
			);
		case 'ready':
			return <span>{hasPages ? pluralize(pageCount, 'page') : pluralize(pageCount, 'slide')}</span>;
	}
}

function fileNameOf(path: string): string {
	return path.split(/[\\/]/).pop() ?? path;
}

/** The name of the folder the file was saved in, such as Downloads. */
function folderNameOf(path: string): string {
	const parts = path.split(/[\\/]/);
	return parts[parts.length - 2] || 'your download folder';
}

function pluralize(count: number, word: string): string {
	return `${count} ${word}${count === 1 ? '' : 's'}`;
}
