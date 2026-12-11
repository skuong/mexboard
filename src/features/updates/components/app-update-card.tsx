import { getVersion } from '@tauri-apps/api/app';
import { Download, LoaderCircle, RefreshCw, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { type UpdateStatus, useAppUpdateStore } from '@/features/updates/stores/app-update-store';

/** Shows whether a newer Mexboard is out and lets the user choose to install it. */
export function AppUpdateCard() {
	const status = useAppUpdateStore((state) => state.status);
	const checkForUpdate = useAppUpdateStore((state) => state.checkForUpdate);
	const downloadAndInstall = useAppUpdateStore((state) => state.downloadAndInstall);
	const restartToFinish = useAppUpdateStore((state) => state.restartToFinish);
	const installedVersion = useInstalledVersion();

	// Checking is cheap and downloads nothing, so do it when the card first shows.
	useEffect(() => {
		if (useAppUpdateStore.getState().status.step === 'idle') {
			void checkForUpdate();
		}
	}, [checkForUpdate]);

	return (
		<div className="flex flex-col gap-3 rounded-xl p-3 ring-1 ring-foreground/10">
			<div className="flex flex-col gap-0.5">
				<span className="text-[13px] font-medium text-foreground">Updates</span>
				<span className="text-[11px] text-muted-foreground">
					{installedVersion ? `Mexboard ${installedVersion}` : 'Mexboard'}
				</span>
			</div>

			<p className="text-xs text-muted-foreground">{describeStatus(status)}</p>

			{status.step === 'downloading' && <DownloadProgress status={status} />}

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

function DownloadProgress({ status }: { status: Extract<UpdateStatus, { step: 'downloading' }> }) {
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

function describeStatus(status: UpdateStatus): string {
	switch (status.step) {
		case 'idle':
		case 'checking':
			return 'Checking for updates…';
		case 'up-to-date':
			return "You're on the latest version.";
		case 'available':
			return `Version ${status.update.version} is available.`;
		case 'downloading':
			return `Downloading version ${status.update.version}…`;
		case 'ready-to-restart':
			return `Version ${status.update.version} is installed. Restart Mexboard to use it.`;
		case 'failed':
			return status.message;
	}
}

function useInstalledVersion(): string | null {
	const [installedVersion, setInstalledVersion] = useState<string | null>(null);
	useEffect(() => {
		getVersion().then(setInstalledVersion, () => setInstalledVersion(null));
	}, []);
	return installedVersion;
}
