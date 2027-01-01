import type { QueryClient } from '@tanstack/react-query';
import { isPickingClips } from '@/features/clip-picking/stores/picked-clips-store';
import { useAppUpdateStore } from '@/features/updates/stores/app-update-store';

export function hasUnfinishedWork(queryClient: QueryClient): boolean {
	return (
		isSettingsOpen() ||
		isDialogOpen() ||
		isPickingClips() ||
		isUpdateStarted() ||
		queryClient.isMutating() > 0
	);
}

function isSettingsOpen(): boolean {
	return window.location.hash.startsWith('#/settings');
}

function isDialogOpen(): boolean {
	return document.querySelector('[role="dialog"], [role="alertdialog"]') !== null;
}

function isUpdateStarted(): boolean {
	const { step } = useAppUpdateStore.getState().status;
	return step === 'downloading' || step === 'ready-to-restart';
}
