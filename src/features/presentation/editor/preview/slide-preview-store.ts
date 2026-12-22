import { create } from 'zustand';
import type { DeckPosition } from '../../model/deck-position';
import type { PreparedShow } from '../../player/lib/prepare-show';

/** A slide playing in place on the canvas, as the room would see it. */
type SlidePreview = {
	frameId: string;
	/** Null while the slides are still being drawn for the preview. */
	show: PreparedShow | null;
	position: DeckPosition;
	/** Whether clicks advance by themselves, until the slide's last click. */
	autoPlaying: boolean;
};

type SlidePreviewState = {
	preview: SlidePreview | null;
	setPreview: (preview: SlidePreview | null) => void;
	updatePreview: (changes: Partial<SlidePreview>) => void;
};

export const useSlidePreviewStore = create<SlidePreviewState>()((set) => ({
	preview: null,
	setPreview: (preview) => set({ preview }),
	updatePreview: (changes) =>
		set(({ preview }) => ({ preview: preview && { ...preview, ...changes } })),
}));
