import { useQuery } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { Button } from '@/components/ui/button';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

/**
 * What the system needs before "Paste history in order" (and pasting from the
 * window) can work: Accessibility on macOS, a desktop shortcut on Wayland.
 */
export function PasteSetupNotes() {
	const { data: permission, refetch } = useQuery({
		queryKey: [QUERY_KEY.PASTE_PERMISSION],
		queryFn: () => commands.getPastePermission(),
		// The user grants it in System Settings, outside Mexboard.
		refetchOnWindowFocus: 'always',
		refetchInterval: (query) => (query.state.data === 'missing' ? 2000 : false),
	});
	const { data: isWayland } = useQuery({
		queryKey: ['is-wayland-session'],
		queryFn: () => commands.isWaylandSession(),
		staleTime: Number.POSITIVE_INFINITY,
	});

	const openSettings = async () => {
		await commands.openPastePermissionSettings();
		await refetch();
	};

	if (permission === 'missing') {
		return (
			<div className="mt-3 rounded-xl border border-border p-3 flex flex-col gap-2">
				<p className="text-xs text-muted-foreground">
					To paste into other apps, allow Mexboard under Privacy &amp; Security &gt; Accessibility.
				</p>
				<Button size="sm" onClick={openSettings} className="self-start cursor-pointer">
					Open System Settings
				</Button>
			</div>
		);
	}

	if (isWayland) {
		return (
			<p className="mt-3 text-xs text-muted-foreground">
				Wayland doesn&apos;t let apps set shortcuts that work everywhere. Add custom shortcuts in
				your desktop&apos;s keyboard settings that run <code>mexboard show</code> and{' '}
				<code>mexboard paste-next</code>.
			</p>
		);
	}

	return null;
}
