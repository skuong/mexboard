import { DrawingJobFailure } from '../job-failure';

export function libraryDownloadFailed(error: unknown): DrawingJobFailure {
	return new DrawingJobFailure(
		'downloadFailed',
		`Couldn't reach libraries.excalidraw.com: ${error instanceof Error ? error.message : String(error)}`,
		"Check the internet connection and try again. Items already in the person's library work offline.",
	);
}
