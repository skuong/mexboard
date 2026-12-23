import { Folder } from 'lucide-react';
import type { CopiedFileDetails } from '@/bindings';
import { FileKindIcon } from '@/features/file-transfers/components/file-kind-icon';
import { fileNameOf } from '@/features/file-transfers/lib/copied-files';
import { formatFileSize } from '@/features/file-transfers/lib/format-file-size';
import { formatRelativeDate } from '@/utils/formatting';

/** One copied file: its name, folder, size and date, or a note that it has gone. */
export function CopiedFileRow({ file }: { file: CopiedFileDetails }) {
	const name = fileNameOf(file.path);
	const folder = file.path.slice(0, file.path.length - name.length);

	return (
		<li className="flex items-center gap-3 py-2.5">
			<span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
				{file.isFolder ? (
					<Folder className="size-4 text-muted-foreground" />
				) : (
					<FileKindIcon name={name} />
				)}
			</span>
			<div className="min-w-0 flex-1">
				<p className="truncate text-sm font-medium select-text">{name}</p>
				<p className="truncate text-xs text-muted-foreground select-text">{folder}</p>
				{!file.exists && (
					<p className="text-xs text-amber-700 dark:text-amber-400">No longer at this path</p>
				)}
			</div>
			<div className="shrink-0 text-right text-xs text-muted-foreground">
				{file.size !== null && <p>{formatFileSize(file.size)}</p>}
				{file.modifiedAt && <p>{formatRelativeDate(file.modifiedAt)}</p>}
			</div>
		</li>
	);
}
