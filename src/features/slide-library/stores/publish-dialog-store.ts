import { create } from 'zustand';
import type { ExportScene } from '@/features/presentation/export/lib/export-scene';
import type { DeckVisibility } from '../lib/slide-library-api';

export const PUBLISH_STEPS = ['details', 'audience', 'check'] as const;
export type PublishStep = (typeof PUBLISH_STEPS)[number];

/** Everything the three steps ask for, kept here so each step reads and edits it directly. */
export type PublishForm = {
	title: string;
	description: string;
	tags: string[];
	coverSlideIndex: number;
	/** Asked only the first time someone publishes. */
	handle: string;
	displayName: string;
	visibility: DeckVisibility;
	allowCopy: boolean;
	includeNotes: boolean;
	acceptedLibraryRules: boolean;
};

type PublishDialogState = {
	/** The drawing being published, or null while the dialog is closed. */
	fileName: string | null;
	/** The drawing as it was when the dialog opened. */
	scene: ExportScene | null;
	step: PublishStep;
	form: PublishForm;
	openDialog: (fileName: string, scene: ExportScene, form: PublishForm, step?: PublishStep) => void;
	closeDialog: () => void;
	goToStep: (step: PublishStep) => void;
	updateForm: (changes: Partial<PublishForm>) => void;
};

export const EMPTY_PUBLISH_FORM: PublishForm = {
	title: '',
	description: '',
	tags: [],
	coverSlideIndex: 0,
	handle: '',
	displayName: '',
	visibility: 'listed',
	allowCopy: true,
	includeNotes: false,
	acceptedLibraryRules: false,
};

/** The three-step Publish to slide library dialog. */
export const usePublishDialogStore = create<PublishDialogState>()((set) => ({
	fileName: null,
	scene: null,
	step: 'details',
	form: EMPTY_PUBLISH_FORM,
	openDialog: (fileName, scene, form, step = 'details') => set({ fileName, scene, form, step }),
	closeDialog: () => set({ fileName: null, scene: null }),
	goToStep: (step) => set({ step }),
	updateForm: (changes) => set((state) => ({ form: { ...state.form, ...changes } })),
}));
