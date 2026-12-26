import { useCallback } from 'react';
import { commands } from '@/bindings';

export const useClipboard = () => {
	const writeTextToSystemClipboard = useCallback(async (text: string) => {
		const result = await commands.writeClipboard(text);
		if (result.status === 'error') throw result.error;
	}, []);

	return { writeTextToSystemClipboard };
};
