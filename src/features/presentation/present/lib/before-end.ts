const WAIT_LIMIT_MS = 1000;

const tasks = new Set<() => Promise<unknown>>();

export function beforePresentationEnds(task: () => Promise<unknown>) {
	tasks.add(task);
	return () => {
		tasks.delete(task);
	};
}

export async function runBeforeEndTasks() {
	const limit = new Promise((resolve) => window.setTimeout(resolve, WAIT_LIMIT_MS));
	await Promise.race([Promise.allSettled([...tasks].map((task) => task())), limit]);
}
