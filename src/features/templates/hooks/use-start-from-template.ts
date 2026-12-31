import { useMutation } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { useDrawingWindowStore } from '@/features/drawing-window/stores/drawing-window-store';
import { runCommand } from '@/lib/run-command';
import { API_BASE_URL, type Template } from '../lib/templates-api';
import { closeTemplateGallery } from '../stores/template-gallery-store';

/** Saves the template as a new drawing and opens it in this window. */
export function useStartFromTemplate({ id, coverUrl }: Template) {
	const openDrawing = useDrawingWindowStore((state) => state.actions?.openDrawing);
	return useMutation({
		mutationFn: () =>
			runCommand(
				commands.createDrawingFromTemplate({ apiBaseUrl: API_BASE_URL, deckId: id, coverUrl }),
			),
		onSuccess: (fileName) => {
			closeTemplateGallery();
			openDrawing?.(fileName);
		},
	});
}
