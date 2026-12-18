import { create } from 'zustand';
import type { ExportScene } from '../lib/export-scene';
import {
	DEFAULT_EXPORT_OPTIONS,
	type ExportOptions,
	optionsForFormat,
} from '../model/export-options';

/** Where an export stands, as the dialog's footer shows it. */
export type ExportStatus =
	| { kind: 'ready' }
	| { kind: 'exporting' }
	| { kind: 'saved'; path: string }
	| { kind: 'failed'; message: string };

type ExportDialogState = {
	/** The drawing as it was when the dialog opened; null while the dialog is closed. */
	scene: ExportScene | null;
	options: ExportOptions;
	previewPageIndex: number;
	status: ExportStatus;
	openDialog: (scene: ExportScene) => void;
	closeDialog: () => void;
	changeOptions: (changes: Partial<ExportOptions>) => void;
	showPreviewPage: (index: number) => void;
	setStatus: (status: ExportStatus) => void;
};

/** The Export dialog. Its options stay as they were for the next export from this window. */
export const useExportDialogStore = create<ExportDialogState>()((set) => ({
	scene: null,
	options: DEFAULT_EXPORT_OPTIONS,
	previewPageIndex: 0,
	status: { kind: 'ready' },
	openDialog: (scene) => set({ scene, previewPageIndex: 0, status: { kind: 'ready' } }),
	closeDialog: () => set({ scene: null }),
	changeOptions: (changes) =>
		set((state) => ({
			options: optionsForFormat({ ...state.options, ...changes }),
			// Pages change with the options, so the preview starts again from the first.
			previewPageIndex: 0,
			status: { kind: 'ready' },
		})),
	showPreviewPage: (previewPageIndex) => set({ previewPageIndex }),
	setStatus: (status) => set({ status }),
}));
