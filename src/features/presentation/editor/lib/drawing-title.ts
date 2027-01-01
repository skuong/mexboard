import { drawingName } from '@/features/drawing-files/lib/drawing-name';

export function drawingTitle(fileName: string | null): string {
	return drawingName(fileName ?? '').trim() || 'Untitled drawing';
}
