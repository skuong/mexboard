import { Download, LoaderCircle, RefreshCw, RotateCcw } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { UpdateDownloadProgress } from '@/features/updates/components/update-download-progress';
import { UpdatesHeading } from '@/features/updates/components/updates-heading';
import { describeUpdateStatus } from '@/features/updates/lib/describe-update-status';
import { useAppUpdateStore } from '@/features/updates/stores/app-update-store';

export function AppUpdateCard() {
	const status = useAppUpdateStore((state) => state.status);
	const checkForUpdate = useAppUpdateStore((state) => state.checkForUpdate);
	const downloadAndInstall = useAppUpdateStore((state) => state.downloadAndInstall);
	const restartToFinish = useAppUpdateStore((state) => state.restartToFinish);

	useEffect(() => {
		if (useAppUpdateStore.getState().status.step === 'idle') {
			void checkForUpdate();
		}
	}, [checkForUpdate]);

	return (
		<div className="flex flex-col gap-3 p-3">
			<UpdatesHeading />
			<p className="text-xs text-muted-foreground">{describeUpdateStatus(status)}</p>

			{status.step === 'downloading' && <UpdateDownloadProgress status={status} />}

			{status.step === 'available' && status.update.body && (
				<p className="max-h-32 overflow-y-auto whitespace-pre-wrap text-xs text-muted-foreground">
					{status.update.body}
				</p>
			)}

			<div>
				{status.step === 'available' ? (
					<Button size="sm" onClick={downloadAndInstall} className="cursor-pointer">
						<Download />
						Download and install
					</Button>
				) : status.step === 'ready-to-restart' ? (
					<Button size="sm" onClick={restartToFinish} className="cursor-pointer">
						<RotateCcw />
						Restart now
					</Button>
				) : (
					<Button
						size="sm"
						variant="outline"
						onClick={checkForUpdate}
						disabled={status.step === 'checking' || status.step === 'downloading'}
						className="cursor-pointer"
					>
						{status.step === 'checking' ? <LoaderCircle className="animate-spin" /> : <RefreshCw />}
						Check for updates
					</Button>
				)}
			</div>
		</div>
	);
}
