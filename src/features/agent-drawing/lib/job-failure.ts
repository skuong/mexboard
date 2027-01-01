import type { DrawingJobErrorCode } from '@/bindings';

export class DrawingJobFailure extends Error {
	constructor(
		readonly code: DrawingJobErrorCode,
		message: string,
		readonly hint: string | null = null,
	) {
		super(message);
		this.name = 'DrawingJobFailure';
	}
}

export function drawingNotFound(fileName: string) {
	return new DrawingJobFailure(
		'drawingNotFound',
		`There's no drawing named "${fileName}".`,
		'List the drawings with `mxb drawing list` or the list_drawings tool.',
	);
}
