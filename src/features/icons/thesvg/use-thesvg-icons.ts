import { useQuery } from '@tanstack/react-query';
import { commands, type ThesvgIcon } from '@/bindings';

export const THESVG_ICONS_QUERY_KEY = 'thesvg-icons';

/**
 * theSVG's catalog of brand logos. The Rust side keeps a copy on disk and
 * refreshes it daily, so here it is loaded once per visit to the tab and
 * dropped from memory shortly after the tab closes.
 */
export function useThesvgIcons() {
	return useQuery({
		queryKey: [THESVG_ICONS_QUERY_KEY],
		queryFn: async (): Promise<ThesvgIcon[]> => {
			const result = await commands.getThesvgIcons();
			if (result.status === 'error') throw new Error(result.error);
			return result.data;
		},
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: 30_000,
		retry: 1,
	});
}

export async function fetchThesvgIconSvg(slug: string, variant: string): Promise<string> {
	const result = await commands.getThesvgIconSvg(slug, variant);
	if (result.status === 'error') throw new Error(result.error);
	return result.data;
}
