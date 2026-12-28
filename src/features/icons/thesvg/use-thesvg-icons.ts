import { useQuery } from '@tanstack/react-query';
import { commands, type ThesvgIcon } from '@/bindings';
import { runCommand } from '@/lib/run-command';

export const THESVG_ICONS_QUERY_KEY = 'thesvg-icons';

/**
 * theSVG's catalog of brand logos. The Rust side keeps a copy on disk and
 * refreshes it daily, so here it is loaded once per visit to the tab and
 * dropped from memory shortly after the tab closes.
 */
export function useThesvgIcons() {
	return useQuery({
		queryKey: [THESVG_ICONS_QUERY_KEY],
		queryFn: fetchThesvgIcons,
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: 30_000,
		retry: 1,
	});
}

export function fetchThesvgIcons(): Promise<ThesvgIcon[]> {
	return runCommand(commands.getThesvgIcons());
}

export function fetchThesvgIconSvg(slug: string, variant: string): Promise<string> {
	return runCommand(commands.getThesvgIconSvg(slug, variant));
}
