import { useMutation } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { runCommand } from '@/lib/run-command';

/** Opens a drawing in the Draw window, or a new one for `null`. */
export function useOpenDrawing() {
	return useMutation({
		mutationFn: (fileName: string | null) => runCommand(commands.openDrawWindow(fileName)),
	});
}

/** Opens the Draw window on the templates to start a drawing from. */
export function useOpenTemplates() {
	return useMutation({ mutationFn: () => runCommand(commands.openTemplates()) });
}

export function useRenameDrawing(fileName: string) {
	return useMutation({
		mutationFn: (newName: string) => runCommand(commands.renameDrawing(fileName, newName)),
	});
}

export function useDeleteDrawing(fileName: string) {
	return useMutation({
		mutationFn: () => runCommand(commands.deleteDrawing(fileName)),
	});
}
