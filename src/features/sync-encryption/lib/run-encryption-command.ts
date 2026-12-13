type CommandResult<T> = { status: 'ok'; data: T } | { status: 'error'; error: string };

/** Unwraps a command result, throwing its error so a dialog can show it. */
export async function runEncryptionCommand<T>(result: Promise<CommandResult<T>>): Promise<T> {
	const outcome = await result;
	if (outcome.status === 'error') throw new Error(outcome.error);
	return outcome.data;
}
