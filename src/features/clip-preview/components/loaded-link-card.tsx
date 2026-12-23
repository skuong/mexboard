import { CirclePlay } from 'lucide-react';
import type { LinkPreview } from '@/bindings';
import { Switch } from '@/components/ui/switch';
import type { LinkAnalysis } from '@/features/clip-preview/utils/link-analysis';

type LoadedLinkCardProps = {
	preview: LinkPreview;
	link: LinkAnalysis;
	isAlwaysLoadSite: boolean;
	onAlwaysLoadChange: (alwaysLoads: boolean) => void;
};

/** A loaded preview: picture, title and source, with where it came from. */
export function LoadedLinkCard({
	preview,
	link,
	isAlwaysLoadSite,
	onAlwaysLoadChange,
}: LoadedLinkCardProps) {
	const isVideo = link.youtubeVideoId !== null;
	const source = [preview.authorName, preview.siteName].filter(Boolean).join(' · ');

	return (
		<article>
			{preview.imageDataUrl && (
				<div className="relative overflow-hidden rounded-xl bg-muted">
					<img src={preview.imageDataUrl} alt="" className="aspect-video w-full object-cover" />
					{isVideo && (
						<CirclePlay
							className="absolute inset-0 m-auto size-14 text-white drop-shadow-lg"
							strokeWidth={1.4}
						/>
					)}
				</div>
			)}
			<h3 className="mt-3 text-base font-semibold select-text">{preview.title ?? link.site}</h3>
			{source && <p className="mt-0.5 text-sm text-muted-foreground">{source}</p>}
			{preview.description && (
				<p className="mt-2 line-clamp-3 text-sm select-text">{preview.description}</p>
			)}
			{!link.looksLikeSignIn && (
				<div className="mt-4 flex items-center gap-3 rounded-xl bg-muted p-3 text-sm text-muted-foreground">
					<span className="flex-1">
						{isAlwaysLoadSite
							? `Previews from ${link.site} load by themselves. Turn this off to load them only when you ask.`
							: `Loaded from ${link.site} when you asked. Turn this on to load ${link.site} previews by themselves.`}
					</span>
					<Switch
						checked={isAlwaysLoadSite}
						onCheckedChange={onAlwaysLoadChange}
						aria-label={`Always load previews for ${link.site}`}
					/>
				</div>
			)}
		</article>
	);
}
