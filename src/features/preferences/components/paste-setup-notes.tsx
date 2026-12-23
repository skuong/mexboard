import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/**
 * What the system needs before "Paste history in order" (and pasting from the
 * window) can work: Accessibility on macOS. The Wayland shortcut rows say what
 * to do there.
 */
export function PasteSetupNotes() {
	const { data: permission, refetch } = useQuery({
		queryKey: [QUERY_KEY.PASTE_PERMISSION],
		queryFn: () => commands.getPastePermission(),
		// The user grants it in System Settings, outside Mexboard.
		refetchOnWindowFocus: 'always',
		refetchInterval: (query) => (query.state.data === 'missing' ? 2000 : false),
	});

	const openSettings = async () => {
		await commands.openPastePermissionSettings();
		await refetch();
	};

	if (permission === 'missing') {
		return (
			<div className="flex flex-col gap-2 rounded-4xl border bg-card p-3">
				<p className="text-xs text-muted-foreground">
					To paste into other apps, allow Mexboard under Privacy &amp; Security &gt; Accessibility.
				</p>
				<Button size="sm" onClick={openSettings} className="self-start cursor-pointer">
					Open System Settings
				</Button>
			</div>
		);
	}

	return null;
}
