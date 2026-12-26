import { useMutation } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { runCommand } from '@/lib/run-command';

// TanStack Query holds mutations back while offline, but these only touch this computer.
const RUNS_OFFLINE = { networkMode: 'always' } as const;

/** Opens a drawing in the Draw window, or a new one for `null`. */
export function useOpenDrawing() {
	return useMutation({
		...RUNS_OFFLINE,
		mutationFn: (fileName: string | null) => runCommand(commands.openDrawWindow(fileName)),
	});
}

export function useRenameDrawing(fileName: string) {
	return useMutation({
		...RUNS_OFFLINE,
		mutationFn: (newName: string) => runCommand(commands.renameDrawing(fileName, newName)),
	});
}

export function useDeleteDrawing(fileName: string) {
	return useMutation({
		...RUNS_OFFLINE,
		mutationFn: () => runCommand(commands.deleteDrawing(fileName)),
	});
}
