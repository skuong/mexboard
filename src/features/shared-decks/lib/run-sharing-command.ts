type CommandResult<T> = { status: 'ok'; data: T } | { status: 'error'; error: string };

/** Unwraps a sharing command's result, throwing its error for the screen to show. */
export async function runSharingCommand<T>(result: Promise<CommandResult<T>>): Promise<T> {
	const outcome = await result;
	if (outcome.status === 'error') throw new Error(outcome.error);
	return outcome.data;
}
