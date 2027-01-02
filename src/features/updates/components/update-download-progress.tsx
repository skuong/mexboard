import type { UpdateStatus } from '@/features/updates/stores/app-update-store';

type UpdateDownloadProgressProps = {
	status: Extract<UpdateStatus, { step: 'downloading' }>;
};

export function UpdateDownloadProgress({ status }: UpdateDownloadProgressProps) {
	const percent = status.totalBytes
		? Math.min(100, Math.round((status.downloadedBytes / status.totalBytes) * 100))
		: null;
	return (
		<div className="h-1.5 overflow-hidden rounded-full bg-muted">
			<div
				className={
					percent === null
						? 'h-full w-1/3 animate-pulse bg-primary'
						: 'h-full bg-primary transition-[width]'
				}
				style={percent === null ? undefined : { width: `${percent}%` }}
			/>
		</div>
	);
}
