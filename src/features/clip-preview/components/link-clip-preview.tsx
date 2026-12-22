import { openUrl } from '@tauri-apps/plugin-opener';
import { ExternalLink, Eye, EyeOff, Link } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ClipActions } from '@/features/clip-preview/components/clip-actions';
import { Fact } from '@/features/clip-preview/components/fact';
import { LinkDetails } from '@/features/clip-preview/components/link-details';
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

	return (
		<PreviewFrame
			icon={Link}
			title={`Link · ${link.site}`}
			facts={link.hiddenCount > 0 && <Fact value={link.hiddenCount} label="values hidden" />}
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
			{showsSecrets && (
				<p className="mt-4 rounded-lg bg-muted p-3 font-mono text-xs break-all select-text">
					{address}
				</p>
			)}
			<div className="mt-4 flex flex-wrap gap-2">
				{link.hiddenCount > 0 && (
					<Button variant="outline" size="sm" onClick={() => setShowsSecrets(!showsSecrets)}>
						{showsSecrets ? <EyeOff /> : <Eye />} {showsSecrets ? 'Hide secrets' : 'Show full link'}
					</Button>
				)}
			</div>
		</PreviewFrame>
	);
}
