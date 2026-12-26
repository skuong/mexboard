import { expect, it } from 'vitest';
import { runCommand } from './run-command';

it("returns the command's data", async () => {
	await expect(runCommand(Promise.resolve({ status: 'ok', data: 3 }))).resolves.toBe(3);
});

it("throws the command's error as an Error the screen can show", async () => {
	const failed = Promise.resolve({ status: 'error' as const, error: 'The disk is full.' });
	await expect(runCommand(failed)).rejects.toEqual(new Error('The disk is full.'));
});
