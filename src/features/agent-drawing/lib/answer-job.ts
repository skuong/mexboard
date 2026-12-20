import {
	commands,
	type DrawingJobOutcome_Deserialize,
	type DrawingJobRequest_Serialize,
} from '@/bindings';
import { DrawingJobFailure } from './job-failure';
import { runJob } from './run-job';

/** Runs the job and always answers, so the app never waits for a lost job. */
export async function answerJob({ jobId, job }: DrawingJobRequest_Serialize): Promise<void> {
	let outcome: DrawingJobOutcome_Deserialize;
	try {
		outcome = { status: 'done', answer: await runJob(job) };
	} catch (error) {
		outcome = { status: 'failed', error: toJobError(error) };
	}
	await commands.finishDrawingJob(jobId, outcome);
}

function toJobError(error: unknown) {
	if (error instanceof DrawingJobFailure) {
		return { code: error.code, message: error.message, hint: error.hint };
	}
	console.error('Drawing job failed', error);
	const message = error instanceof Error ? error.message : String(error);
	return { code: 'internal' as const, message: `The drawing work failed: ${message}`, hint: null };
}
