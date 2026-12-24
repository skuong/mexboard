import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';

const COPIED_FEEDBACK_MS = 1500;

/** A command to paste into another app's settings, with a button that copies it. */
export function CopyableCommand({ command }: { command: string }) {
	const { writeTextToSystemClipboard } = useClipboard();
	const [isCopied, setIsCopied] = useState(false);

	const copy = async () => {
		await writeTextToSystemClipboard(command);
		setIsCopied(true);
		setTimeout(() => setIsCopied(false), COPIED_FEEDBACK_MS);
	};

	return (
		<div className="flex items-center gap-2 rounded-xl bg-muted py-1 pr-1 pl-2.5">
			<code className="min-w-0 flex-1 break-all text-xs">{command}</code>
			<Button variant="outline" size="xs" onClick={copy} className="cursor-pointer">
				{isCopied ? <Check className="size-3" /> : <Copy className="size-3" />}
				{isCopied ? 'Copied' : 'Copy'}
			</Button>
		</div>
	);
}
