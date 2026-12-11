import { check, type Update } from '@tauri-apps/plugin-updater';
import { create } from 'zustand';
import { commands } from '@/bindings';

/**
 * Where the update flow is. Nothing is downloaded until the user asks:
 * checking only reads the release manifest.
 */
export type UpdateStatus =
	| { step: 'idle' }
	| { step: 'checking' }
	| { step: 'up-to-date' }
	| { step: 'available'; update: Update }
	| { step: 'downloading'; update: Update; downloadedBytes: number; totalBytes: number | null }
	| { step: 'ready-to-restart'; update: Update }
	| { step: 'failed'; message: string };

type AppUpdateState = {
	status: UpdateStatus;
	checkForUpdate: () => Promise<void>;
	downloadAndInstall: () => Promise<void>;
	restartToFinish: () => Promise<void>;
};

// Kept in a store rather than component state so a download in progress
// survives closing the settings sheet or switching tabs.
export const useAppUpdateStore = create<AppUpdateState>()((set, get) => ({
	status: { step: 'idle' },

	checkForUpdate: async () => {
		const { step } = get().status;
		if (step === 'checking' || step === 'downloading' || step === 'ready-to-restart') return;

		set({ status: { step: 'checking' } });
		try {
			const update = await check();
			set({ status: update ? { step: 'available', update } : { step: 'up-to-date' } });
		} catch (error) {
			set({ status: { step: 'failed', message: `Couldn't check for updates: ${String(error)}` } });
		}
	},

	downloadAndInstall: async () => {
		const status = get().status;
		if (status.step !== 'available') return;
		const { update } = status;

		set({ status: { step: 'downloading', update, downloadedBytes: 0, totalBytes: null } });
		try {
			await update.downloadAndInstall((event) => {
				const current = get().status;
				if (current.step !== 'downloading') return;
				if (event.event === 'Started') {
					set({ status: { ...current, totalBytes: event.data.contentLength ?? null } });
				} else if (event.event === 'Progress') {
					set({
						status: {
							...current,
							downloadedBytes: current.downloadedBytes + event.data.chunkLength,
						},
					});
				}
			});
			// On Windows the installer closes Mexboard itself, so this is only reached elsewhere.
			set({ status: { step: 'ready-to-restart', update } });
		} catch (error) {
			set({ status: { step: 'failed', message: `Couldn't install the update: ${String(error)}` } });
		}
	},

	restartToFinish: async () => {
		await commands.restartApp();
	},
}));
