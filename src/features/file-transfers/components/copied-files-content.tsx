import { Files } from 'lucide-react';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { FileNameRow } from '@/features/file-transfers/components/file-name-row';
import { copiedFilePaths, fileNameOf } from '@/features/file-transfers/lib/copied-files';

const SHOWN_FILES = 3;

/** A clip of files copied in a file manager: how many, and the first few names. */
export function CopiedFilesContent() {
	const paths = copiedFilePaths(useClipboardItem());
	const hiddenCount = paths.length - SHOWN_FILES;

	return (
		<div className="flex flex-col gap-1.5">
			<p className="flex items-center gap-1.5 text-xs text-muted-foreground">
				<Files className="size-3.5" />
				{paths.length === 1 ? '1 copied file' : `${paths.length} copied files`}
			</p>
			<ul className="flex flex-col gap-1">
				{paths.slice(0, SHOWN_FILES).map((path) => (
					<FileNameRow key={path} name={fileNameOf(path)} />
				))}
			</ul>
			{hiddenCount > 0 && <p className="text-xs text-muted-foreground">and {hiddenCount} more</p>}
		</div>
	);
}
