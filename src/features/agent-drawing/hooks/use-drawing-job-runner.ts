import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from 'react';
import { commands, type DrawingJobRequest_Serialize } from '@/bindings';
import { answerJob } from '../lib/answer-job';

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
			queue = queue.then(() => answerJob(event.payload));
		});
		if (window.label === 'main') void listening.then(() => commands.reportDrawingJobsReady());
		return () => {
			void listening.then((unlisten) => unlisten());
		};
	}, []);
}
