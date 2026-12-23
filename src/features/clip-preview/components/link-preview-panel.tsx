import { Globe, LoaderCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadedLinkCard } from '@/features/clip-preview/components/loaded-link-card';
import { useLinkPreview } from '@/features/clip-preview/hooks/use-link-preview';
import type { LinkAnalysis } from '@/features/clip-preview/utils/link-analysis';

type LinkPreviewPanelProps = { address: string; link: LinkAnalysis };

/**
 * Where the link's own preview goes. Until the user asks, it says that
 * nothing was sent to the site, and offers Load preview.
 */
export function LinkPreviewPanel({ address, link }: LinkPreviewPanelProps) {
	const preview = useLinkPreview(address, link);

	if (preview.data) {
		return (
			<LoadedLinkCard
				preview={preview.data}
				link={link}
				isAlwaysLoadSite={preview.isAlwaysLoadSite}
				onAlwaysLoadChange={preview.setAlwaysLoads}
			/>
		);
	}
	if (preview.isFetching) {
		return (
			<Note>
				<LoaderCircle className="size-4 shrink-0 animate-spin" /> Loading a preview from {link.site}
				…
			</Note>
		);
	}
	if (!link.isSecure) {
		return <Note>Previews load only for https links, so nothing is sent to {link.site}.</Note>;
	}

	return (
		<>
			<Note>
				<Globe className="size-4 shrink-0" />
				{preview.error
					? `The preview didn't load. ${preview.error.message}.`
					: `No preview loaded. Nothing has been sent to ${link.site}.`}
			</Note>
			<Button variant="outline" size="sm" className="mt-3" onClick={preview.load}>
				<RefreshCw /> {link.looksLikeSignIn ? 'Load preview anyway' : 'Load preview'}
			</Button>
		</>
	);
}

function Note({ children }: { children: React.ReactNode }) {
	return (
		<p className="flex items-center gap-2.5 rounded-xl bg-muted p-3 text-sm text-muted-foreground">
			{children}
		</p>
	);
}
