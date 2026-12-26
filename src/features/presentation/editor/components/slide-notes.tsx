import { CaptureUpdateAction } from '@excalidraw/excalidraw';
import type { JSONContent } from '@tiptap/core';
import { useRef, useState } from 'react';
import type { DeckSlide } from '../../model/deck';
import { NotesEditor, type NotesEditorHandle } from '../../notes/components/notes-editor';
import { notesSettings, readNotesDocument } from '../../notes/lib/notes-document';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { useRevealPanelPart } from '../hooks/use-reveal-panel-part';
import { updateSlideSettings } from '../lib/slide-edits';

export function SlideNotes({ slide }: { slide: DeckSlide }) {
	const api = usePresentationEditorStore((state) => state.api);
	const [initialContent] = useState(() => readNotesDocument(slide.settings));
	const editorRef = useRef<NotesEditorHandle>(null);
	useRevealPanelPart('notes', () => editorRef.current?.focusEnd());

	const save = (doc: JSONContent) => {
		// Typing joins the next undo step instead of making one per key.
		if (api)
			updateSlideSettings(api, slide.frameId, notesSettings(doc), CaptureUpdateAction.EVENTUALLY);
	};

	// Contained, so typing here doesn't lay out the animations above again on every key.
	return (
		<section className="contain-content flex max-h-2/5 shrink-0 flex-col gap-2 border-t border-border p-3">
			<h3 className="shrink-0 truncate text-sm font-medium">Notes for {slide.name}</h3>
			<NotesEditor
				ref={editorRef}
				initialContent={initialContent}
				label={`Notes for ${slide.name}`}
				placeholder="What to say on this slide. Only you see it while presenting."
				onChange={save}
			/>
		</section>
	);
}
