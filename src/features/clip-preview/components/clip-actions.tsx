import { useQueryClient } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { useIsPickingClips } from '@/features/clip-picking/stores/picked-clips-store';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';

/** The pane's usual buttons: copy the clip, or paste it. */
export function ClipActions() {
	return (
		<>
			<CopyClipButton />
			<PasteClipButton />
		</>
	);
}

export function CopyClipButton() {
	const item = useClipboardItem();
	const queryClient = useQueryClient();

	const copy = async () => {
		const { status } = await commands.writeClipboardItemToSystemClipboard(item.id);
		if (status === 'ok') void queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });
	};

	return (
		<Button variant="outline" size="sm" onClick={() => void copy()}>
			<Copy /> Copy
		</Button>
	);
}

/** Pastes the clip into the app the user came from, as Enter does unless clips are being picked. */
export function PasteClipButton() {
	const item = useClipboardItem();
	const isPicking = useIsPickingClips();

	return (
		<Button size="sm" onClick={() => void commands.pasteClipboardToOtherApp(item.id)}>
			Paste
			{!isPicking && <kbd className="font-sans text-xs font-normal opacity-70">Enter</kbd>}
		</Button>
	);
}
