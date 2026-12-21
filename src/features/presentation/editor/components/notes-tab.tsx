import { CaptureUpdateAction } from '@excalidraw/excalidraw';
import type { JSONContent } from '@tiptap/core';
import { useState } from 'react';
import type { DeckSlide } from '../../model/deck';
import { NotesEditor } from '../../notes/components/notes-editor';
import { notesSettings, readNotesDocument } from '../../notes/lib/notes-document';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { updateSlideSettings } from '../lib/slide-edits';

/** Speaker notes for the current slide, shown only in the presenter window. */
export function NotesTab() {
	const slide = useCurrentSlide();
	if (!slide) {
		return (
			<p className="px-2 py-6 text-center text-sm text-muted-foreground">
				Add a slide first, then write what you want to say on it.
			</p>
		);
	}
	// A new key starts the editor afresh when another slide becomes current.
	return <SlideNotesEditor key={slide.frameId} slide={slide} />;
}

function SlideNotesEditor({ slide }: { slide: DeckSlide }) {
	const api = usePresentationEditorStore((state) => state.api);
	// Read once: the editor keeps its own copy while it's open.
	const [initialContent] = useState(() => readNotesDocument(slide.settings));

	const save = (doc: JSONContent) => {
		// Typing joins the next undo step instead of making one per key.
		if (api)
			updateSlideSettings(api, slide.frameId, notesSettings(doc), CaptureUpdateAction.EVENTUALLY);
	};

	return (
		<div className="flex flex-col gap-2">
			<p className="px-1 text-xs text-muted-foreground">
				<span className="font-medium text-foreground">{slide.name}</span> · what to say on this
				slide
			</p>
			<NotesEditor
				initialContent={initialContent}
				label={`Notes for ${slide.name}`}
				placeholder="Only you see these notes while presenting."
				onChange={save}
			/>
		</div>
	);
}
