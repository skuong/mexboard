import { FileKindIcon } from '@/features/file-transfers/components/file-kind-icon';
import { formatFileSize } from '@/features/file-transfers/lib/format-file-size';

/** One file in a card: its icon, its name and, when known, its size. */
export function FileNameRow({ name, size }: { name: string; size?: number | null }) {
	return (
		<li className="flex min-w-0 items-center gap-2 text-sm">
			<FileKindIcon name={name} />
			<span className="min-w-0 flex-1 truncate">{name}</span>
			{size != null && (
				<span className="shrink-0 text-xs text-muted-foreground">{formatFileSize(size)}</span>
			)}
		</li>
	);
}
