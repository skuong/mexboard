type CommandResult<T> = { status: 'ok'; data: T } | { status: 'error'; error: string };

export async function runCommand<T>(result: Promise<CommandResult<T>>): Promise<T> {
	const outcome = await result;
	if (outcome.status === 'error') throw new Error(outcome.error);
	return outcome.data;
}
