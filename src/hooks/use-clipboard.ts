import { useCallback } from 'react';
import { commands } from '@/bindings';
import { runCommand } from '@/lib/run-command';

export const useClipboard = () => {
	const writeTextToSystemClipboard = useCallback(async (text: string) => {
		await runCommand(commands.writeClipboard(text));
	}, []);

	return { writeTextToSystemClipboard };
};
