import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import { usePanelPublication } from '../../hooks/use-panel-publication';
import { deckPageUrl } from '../../lib/library-site';

/** The deck's address on mexboard.com, with a button to copy it. */
export function DeckLinkRow() {
	const { deck } = usePanelPublication();
	const { writeTextToSystemClipboard } = useClipboard();
	const [isCopied, setIsCopied] = useState(false);
	if (!deck) return null;
	const url = deckPageUrl(deck.slug);

	return (
		<div className="flex items-center gap-2 rounded-lg border bg-muted/40 py-1 pr-1 pl-3">
			<span className="min-w-0 flex-1 truncate font-mono text-xs">
				{url.replace('https://', '')}
			</span>
			<Button
				size="sm"
				variant="outline"
				onClick={async () => {
					await writeTextToSystemClipboard(url);
					setIsCopied(true);
				}}
			>
				{isCopied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
				{isCopied ? 'Copied' : 'Copy'}
			</Button>
		</div>
	);
}
