import { CaptureUpdateAction } from '@excalidraw/excalidraw';
import { useState } from 'react';
import type { DeckSlide } from '../../model/deck';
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
	return <NotesEditor key={slide.frameId} slide={slide} />;
}

function NotesEditor({ slide }: { slide: DeckSlide }) {
	const api = usePresentationEditorStore((state) => state.api);
	const [notes, setNotes] = useState(slide.settings.notes);

	const save = (next: string) => {
		setNotes(next);
		// Typing joins the next undo step instead of making one per key.
		if (api)
			updateSlideSettings(api, slide.frameId, { notes: next }, CaptureUpdateAction.EVENTUALLY);
	};

	return (
		<div className="flex flex-col gap-2">
			<label htmlFor="presentation-notes" className="text-sm font-medium">
				Notes for {slide.name}
			</label>
			<textarea
				id="presentation-notes"
				value={notes}
				onChange={(event) => save(event.target.value)}
				placeholder="What to say on this slide. Only you see these while presenting."
				className="min-h-48 resize-y text-sm leading-relaxed whitespace-pre-wrap"
			/>
		</div>
	);
}
