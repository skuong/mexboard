import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from 'react';
import { commands, type DrawingJobRequest_Serialize } from '@/bindings';

const JOB_EVENT = 'agent-drawing::job';

/**
 * Takes the drawing jobs the app hands this window, one at a time, so two
 * jobs never change the same drawing at once. The main window tells the app
 * when it's listening; the Draw window gets jobs only for the drawing it shows.
 */
export function useDrawingJobRunner() {
	useEffect(() => {
		const window = getCurrentWindow();
		let queue = Promise.resolve();
		const listening = window.listen<DrawingJobRequest_Serialize>(JOB_EVENT, (event) => {
			queue = queue.then(() => loadAndAnswerJob(event.payload));
		});
		if (window.label === 'main') void listening.then(() => commands.reportDrawingJobsReady());
		return () => {
			void listening.then((unlisten) => unlisten());
		};
	}, []);
}

/**
 * The job code pulls in all of Excalidraw, so it loads with the first job
 * instead of with every window. If it can't load, the job is still answered,
 * so the app never waits for it.
 */
async function loadAndAnswerJob(request: DrawingJobRequest_Serialize): Promise<void> {
	let answerJob: typeof import('../lib/answer-job').answerJob;
	try {
		({ answerJob } = await import('../lib/answer-job'));
	} catch (error) {
		console.error('Could not load the drawing job code', error);
		await commands.finishDrawingJob(request.jobId, {
			status: 'failed',
			error: { code: 'internal', message: 'The drawing tools failed to load.', hint: null },
		});
		return;
	}
	await answerJob(request);
}
