import { Minus, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { DeckSlide } from '../../model/deck';
import { NotesViewer } from '../../notes/components/notes-viewer';
import { readNotesDocument } from '../../notes/lib/notes-document';

const FONT_SIZES_PX = [14, 16, 18, 22, 26, 32];

/** The current slide's notes, with buttons to make the text larger or smaller. */
export function PresenterNotes({ slide }: { slide: DeckSlide }) {
	const [sizeIndex, setSizeIndex] = useState(2);
	const { notes, richNotes } = slide.settings;
	const hasNotes = notes.trim() !== '';
	const content = useMemo(() => readNotesDocument({ notes, richNotes }), [notes, richNotes]);

	return (
		<section className="flex min-h-0 flex-1 flex-col gap-2 rounded-2xl border border-border p-4">
			<header className="flex items-center justify-between">
				<h2 className="text-xs font-medium text-muted-foreground uppercase">Notes</h2>
				<div className="flex">
					<Button
						variant="ghost"
						size="icon-xs"
						aria-label="Smaller text"
						disabled={sizeIndex === 0}
						onClick={() => setSizeIndex(sizeIndex - 1)}
					>
						<Minus />
					</Button>
					<Button
						variant="ghost"
						size="icon-xs"
						aria-label="Larger text"
						disabled={sizeIndex === FONT_SIZES_PX.length - 1}
						onClick={() => setSizeIndex(sizeIndex + 1)}
					>
						<Plus />
					</Button>
				</div>
			</header>
			<div
				className="min-h-0 flex-1 overflow-y-auto"
				style={{ fontSize: FONT_SIZES_PX[sizeIndex] }}
			>
				{hasNotes ? (
					<NotesViewer content={content} />
				) : (
					<span className="text-muted-foreground">No notes on this slide.</span>
				)}
			</div>
		</section>
	);
}
