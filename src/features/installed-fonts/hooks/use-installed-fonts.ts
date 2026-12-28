import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { runCommand } from '@/lib/run-command';

export function useInstalledFonts({ enabled = true } = {}) {
	return useQuery({
		queryKey: ['installed-fonts'],
		queryFn: () => runCommand(commands.listInstalledFonts()),
		staleTime: Number.POSITIVE_INFINITY,
		enabled,
	});
}
