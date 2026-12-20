import type { DrawingJobErrorCode } from '@/bindings';

/** A drawing job that can't be done, with the code the app reports to the agent. */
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
