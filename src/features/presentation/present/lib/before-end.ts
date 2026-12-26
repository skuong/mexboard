const WAIT_LIMIT_MS = 1000;

const tasks = new Set<() => Promise<unknown>>();

/** For work such as telling the phone remote. Returns a function that takes the task away again. */
export function beforePresentationEnds(task: () => Promise<unknown>) {
	tasks.add(task);
	return () => {
		tasks.delete(task);
	};
}

/** Runs the tasks, waiting at most a second so the windows always close. */
export async function runBeforeEndTasks() {
	const limit = new Promise((resolve) => window.setTimeout(resolve, WAIT_LIMIT_MS));
	await Promise.race([Promise.allSettled([...tasks].map((task) => task())), limit]);
}
