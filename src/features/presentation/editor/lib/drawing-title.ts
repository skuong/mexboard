import { drawingName } from '@/features/drawing-files/lib/drawing-name';

/** A drawing's name as people see it: its file name without ".excalidraw". */
export function drawingTitle(fileName: string | null): string {
	return drawingName(fileName ?? '').trim() || 'Untitled drawing';
}
