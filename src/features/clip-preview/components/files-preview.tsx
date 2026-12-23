import { revealItemInDir } from '@tauri-apps/plugin-opener';
import { Files, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PasteClipButton } from '@/features/clip-preview/components/clip-actions';
import { CopiedFileRow } from '@/features/clip-preview/components/copied-file-row';
import { Fact } from '@/features/clip-preview/components/fact';
import { PreviewFrame } from '@/features/clip-preview/components/preview-frame';
import { useCopiedFileDetails } from '@/features/clip-preview/hooks/use-copied-file-details';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { fileNameOf } from '@/features/file-transfers/lib/copied-files';
import { formatFileSize } from '@/features/file-transfers/lib/format-file-size';
import { imageProtocolUrl } from '@/utils/image-protocol-url';

/** Each copied file, read from disk now: where it is, its size, and whether it is still there. */
export function FilesPreview() {
	const item = useClipboardItem();
	const { data: files = [] } = useCopiedFileDetails(item.id);
	const pictureIndex = files.findIndex((file) => file.isPicture && file.exists);
	const firstFoundPath = files.find((file) => file.exists)?.path;
	const totalSize = files.reduce((total, file) => total + (file.size ?? 0), 0);

	return (
		<PreviewFrame
			icon={Files}
			title={files.length === 1 ? '1 copied file' : `${files.length} copied files`}
			facts={
				<>
					<Fact value={files.length} label={files.length === 1 ? 'file' : 'files'} />
					{totalSize > 0 && <Fact value={formatFileSize(totalSize)} label="in all" />}
				</>
			}
			actions={
				<>
					<Button
						variant="outline"
						size="sm"
						disabled={!firstFoundPath}
						onClick={() => firstFoundPath && void revealItemInDir(firstFoundPath)}
					>
						<FolderOpen /> Show in folder
					</Button>
					<PasteClipButton />
				</>
			}
		>
			{pictureIndex !== -1 && (
				<img
					src={imageProtocolUrl('/copied-file', { id: item.id, index: pictureIndex })}
					alt={fileNameOf(files[pictureIndex].path)}
					className="mb-2 max-h-48 w-full rounded-xl bg-muted object-contain"
				/>
			)}
			<ul className="divide-y">
				{files.map((file) => (
					<CopiedFileRow key={file.path} file={file} />
				))}
			</ul>
		</PreviewFrame>
	);
}
