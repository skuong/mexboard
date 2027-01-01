import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import { countWords, speakingTimeLabel } from '../lib/speaking-time';

export function NotesSpeakingTime({ editor }: { editor: Editor }) {
	const words = useEditorState({
		editor,
		selector: ({ editor: current }) => countWords(current.getText()),
	});
	if (words === 0) return null;

	return (
		<p className="px-1 text-right text-xs text-muted-foreground" aria-live="polite">
			{words === 1 ? '1 word' : `${words} words`} · {speakingTimeLabel(words)} to say
		</p>
	);
}
