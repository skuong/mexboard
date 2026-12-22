import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { commands } from '@/bindings';
import { useAlwaysLoadPreviewSites } from '@/features/clip-preview/hooks/use-always-load-preview-sites';
import type { LinkAnalysis } from '@/features/clip-preview/utils/link-analysis';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/**
 * The link's preview, loaded only after the user presses Load preview, or at
 * once for a site they chose to always load, unless the link looks like a
 * sign-in link. A loaded preview stays in memory, never in the history.
 */
export function useLinkPreview(address: string, link: LinkAnalysis) {
	const { sites, setAlwaysLoads } = useAlwaysLoadPreviewSites();
	const [wasRequested, setWasRequested] = useState(false);
	const isAlwaysLoadSite = sites.includes(link.site);
	const loadsByItself = isAlwaysLoadSite && !link.looksLikeSignIn && link.isSecure;

	const query = useQuery({
		queryKey: [QUERY_KEY.LINK_PREVIEW, address],
		enabled: wasRequested || loadsByItself,
		staleTime: Number.POSITIVE_INFINITY,
		retry: false,
		queryFn: async () => {
			const result = await commands.loadLinkPreview(address);
			if (result.status === 'error') throw new Error(result.error);
			return result.data;
		},
	});

	return {
		...query,
		load: () => (wasRequested ? void query.refetch() : setWasRequested(true)),
		isAlwaysLoadSite,
		setAlwaysLoads: (alwaysLoads: boolean) => setAlwaysLoads(link.site, alwaysLoads),
	};
}
