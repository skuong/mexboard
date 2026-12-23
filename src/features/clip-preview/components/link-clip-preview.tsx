import { openUrl } from '@tauri-apps/plugin-opener';
import { CirclePlay, ExternalLink, Eye, EyeOff, Link } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ClipActions } from '@/features/clip-preview/components/clip-actions';
import { Fact } from '@/features/clip-preview/components/fact';
import { LinkDetails } from '@/features/clip-preview/components/link-details';
import { LinkPreviewPanel } from '@/features/clip-preview/components/link-preview-panel';
import { PreviewFrame } from '@/features/clip-preview/components/preview-frame';
import { SignInLinkWarning } from '@/features/clip-preview/components/sign-in-link-warning';
import { TextPreview } from '@/features/clip-preview/components/text-preview';
import { analyzeLink } from '@/features/clip-preview/utils/link-analysis';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';

/** A link, read on the device: nothing is sent to its site from here. */
export function LinkClipPreview() {
	const address = (useClipboardItem().content ?? '').trim();
	const link = useMemo(() => analyzeLink(address), [address]);
	const [showsSecrets, setShowsSecrets] = useState(false);
	if (!link) return <TextPreview />;
	const isVideo = link.youtubeVideoId !== null;

	return (
		<PreviewFrame
			icon={isVideo ? CirclePlay : Link}
			title={`${isVideo ? 'Video link' : 'Link'} · ${link.site.replace(/^www\./, '')}`}
			facts={
				<>
					{link.youtubeVideoId && <Fact value={link.youtubeVideoId} label="video" />}
					{link.hiddenCount > 0 && (
						<Fact
							value={link.hiddenCount}
							label={link.hiddenCount === 1 ? 'value hidden' : 'values hidden'}
						/>
					)}
				</>
			}
			actions={
				<>
					<Button variant="outline" size="sm" onClick={() => void openUrl(address)}>
						<ExternalLink /> Open
					</Button>
					<ClipActions />
				</>
			}
		>
			{link.looksLikeSignIn && <SignInLinkWarning />}
			<LinkDetails link={link} showsSecrets={showsSecrets} />
			{link.hiddenCount > 0 && (
				<Button
					variant="outline"
					size="sm"
					className="mt-3"
					onClick={() => setShowsSecrets(!showsSecrets)}
				>
					{showsSecrets ? <EyeOff /> : <Eye />} {showsSecrets ? 'Hide secrets' : 'Show full link'}
				</Button>
			)}
			{showsSecrets && (
				<p className="mt-3 rounded-lg bg-muted p-3 font-mono text-xs break-all select-text">
					{address}
				</p>
			)}
			<div className="mt-5">
				<LinkPreviewPanel address={address} link={link} />
			</div>
		</PreviewFrame>
	);
}
