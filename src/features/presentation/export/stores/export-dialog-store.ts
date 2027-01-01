import { create } from 'zustand';
import type { ExportScene } from '../lib/export-scene';
import {
	DEFAULT_EXPORT_OPTIONS,
	type ExportOptions,
	optionsForFormat,
} from '../model/export-options';

export type ExportStatus =
	| { kind: 'ready' }
	| { kind: 'exporting' }
	| { kind: 'saved'; path: string }
	| { kind: 'failed'; message: string };

type ExportDialogState = {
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
			previewPageIndex: 0,
			status: { kind: 'ready' },
		})),
	showPreviewPage: (previewPageIndex) => set({ previewPageIndex }),
	setStatus: (status) => set({ status }),
}));
