import { platform } from '@tauri-apps/plugin-os';
import { SearchHighlightedText } from '@/features/clipboard/components/search-highlighted-text';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';
import { CopiedFilesContent } from '@/features/file-transfers/components/copied-files-content';
import { isCopiedFiles } from '@/features/file-transfers/lib/copied-files';

export function ClipboardItemContent() {
	const item = useClipboardItem();
	const previewSrc =
		platform() === 'windows'
			? `http://image.localhost/preview?id=${item.id}`
			: `image://localhost/preview?id=${item.id}`;

	if (isCopiedFiles(item)) return <CopiedFilesContent />;

	return (
		<>
			{item.content && (
				<pre
					className={`whitespace-pre-wrap line-clamp-5 wrap-break-word text-card-foreground text-sm leading-relaxed font-[inherit]`}
				>
					<SearchHighlightedText text={item.content} />
				</pre>
			)}

			{!item.content && (
				<div className="w-full">
					<img src={previewSrc} alt="Preview of the clipboard content" className="mx-auto" />
				</div>
			)}
		</>
	);
}
