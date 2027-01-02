import type { UpdateStatus } from '@/features/updates/stores/app-update-store';

export function describeUpdateStatus(status: UpdateStatus): string {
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
