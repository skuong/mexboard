/** A drawing's name as people see it: its file name without ".excalidraw". */
export function drawingTitle(fileName: string | null): string {
	return fileName?.replace(/\.excalidraw$/i, '').trim() || 'Untitled drawing';
}
