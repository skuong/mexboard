import { drawingTitle } from '../../editor/lib/drawing-title';
import type { DeckSlide } from '../../model/deck';
import type { EditorScene } from '../../stores/presentation-editor-store';
import type { ExportScene } from './export-scene';

type EditorState = EditorScene & { slides: DeckSlide[]; drawingFileName: string | null };

/** The drawing as the editor has it now, with only the slides that play. */
export function editorExportScene(editor: EditorState): ExportScene {
	return {
		title: drawingTitle(editor.drawingFileName),
		elements: editor.elements,
		files: editor.files,
		theme: editor.theme,
		viewBackgroundColor: editor.viewBackgroundColor,
		slides: editor.slides.filter((slide) => !slide.settings.hidden),
	};
}
