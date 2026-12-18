import { formatFileSize } from '@/features/file-transfers/lib/format-file-size';

type TransferProgressProps = {
	doneBytes: number | null;
	totalBytes: number | null;
};

/** A bar with "12 MB of 40 MB" under it, for a running upload or download. */
export function TransferProgress({ doneBytes, totalBytes }: TransferProgressProps) {
	const done = doneBytes ?? 0;
	const total = totalBytes ?? 0;
	const percent = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;

	return (
		<div className="flex flex-col gap-1">
			<div
				className="h-1.5 overflow-hidden rounded-full bg-muted"
				role="progressbar"
				aria-valuenow={percent}
				aria-valuemin={0}
				aria-valuemax={100}
			>
				<div className="h-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
			</div>
			<p className="text-xs text-muted-foreground">
				{formatFileSize(done)} of {formatFileSize(total)}
			</p>
		</div>
	);
}
