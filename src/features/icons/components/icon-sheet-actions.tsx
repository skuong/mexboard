import { Check, ClipboardPaste, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { CopyFormat } from '@/features/icons/utils/copy-format';
import { copyToClipboard } from '@/features/icons/utils/icon-clipboard';
import { cn } from '@/utils/cn';

const COPIED_FEEDBACK_MS = 1200;

/** The sheet's main action. Enter does the same. */
export function PasteButton({ onPaste }: { onPaste: () => void }) {
	return (
		<Button size="lg" className="relative w-full cursor-pointer font-semibold" onClick={onPaste}>
			<ClipboardPaste className="size-4" />
			Paste SVG
			<kbd className="absolute right-2.5 rounded border border-current/30 px-1.5 font-mono text-[10px] opacity-70">
				↵
			</kbd>
		</Button>
	);
}

type CopyButtonsProps = {
	formats: readonly CopyFormat[];
	/** Called after a format was put on the clipboard. */
	onCopied: () => void;
};

export function CopyButtons({ formats, onCopied }: CopyButtonsProps) {
	return (
		<div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${formats.length}, auto)` }}>
			{formats.map((format) => (
				<CopyButton key={format.label} format={format} onCopied={onCopied} />
			))}
		</div>
	);
}

function CopyButton({ format, onCopied }: { format: CopyFormat; onCopied: () => void }) {
	const [wasCopied, setWasCopied] = useState(false);

	useEffect(() => {
		if (!wasCopied) return;
		const timeout = setTimeout(() => setWasCopied(false), COPIED_FEEDBACK_MS);
		return () => clearTimeout(timeout);
	}, [wasCopied]);

	const copy = async () => {
		try {
			if (!(await copyToClipboard(await format.getText()))) return;
			setWasCopied(true);
			onCopied();
		} catch (error) {
			console.error(`Couldn't copy the ${format.label}`, error);
		}
	};

	return (
		<Button
			variant="outline"
			aria-label={format.menuLabel}
			className={cn(
				'min-w-0 cursor-pointer gap-1.5 px-2',
				wasCopied &&
					'border-green-600/40 text-green-700 dark:border-green-400/40 dark:text-green-400',
			)}
			onClick={copy}
		>
			{wasCopied ? (
				<Check className="size-3.5 shrink-0" />
			) : (
				<Copy className="size-3.5 shrink-0 opacity-60" />
			)}
			<span className="truncate">{wasCopied ? 'Copied' : format.label}</span>
		</Button>
	);
}
