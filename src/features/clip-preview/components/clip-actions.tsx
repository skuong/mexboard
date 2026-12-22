import { useQueryClient } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { useClipboardItem } from '@/features/clipboard/hooks/use-clipboard-item';

/** Copy the clip, or paste it into the app the user came from. Enter pastes too. */
export function ClipActions() {
	const item = useClipboardItem();
	const queryClient = useQueryClient();

	const copy = async () => {
		const { status } = await commands.writeClipboardItemToSystemClipboard(item.id);
		if (status === 'ok') void queryClient.invalidateQueries({ queryKey: [QUERY_KEY.CLIPBOARDS] });
	};

	return (
		<>
			<Button variant="outline" size="sm" onClick={() => void copy()}>
				<Copy /> Copy
			</Button>
			<Button size="sm" onClick={() => void commands.pasteClipboardToOtherApp(item.id)}>
				Paste <kbd className="text-xs font-normal opacity-70">Enter</kbd>
			</Button>
		</>
	);
}
