/** A short message for a failed encryption command, to show under the buttons. */
export function toErrorMessage(error: unknown): string {
	if (typeof error === 'string') return error;
	if (error instanceof Error) return error.message;
	return 'Something went wrong. Try again.';
}
