import type { GlobalShortcutAction, GlobalShortcutStatus } from '@/bindings';
import { Button } from '@/components/ui/button';
import { PressStatus } from '@/features/first-run/components/press-status';
import { usePortalShortcuts } from '@/features/hotkey/hooks/use-portal-shortcuts';

/**
 * On desktops with a shortcuts portal, such as GNOME 48 and KDE Plasma, the desktop asks
 * the user in its own dialog. Both of Mexboard's shortcuts are asked for at once.
 */
export function PortalSetup({
	action,
	status,
}: {
	action: GlobalShortcutAction;
	status: GlobalShortcutStatus;
}) {
	const { bind, configure } = usePortalShortcuts();
	const keys = status.keysDescription;
	const error = bind.error ?? configure.error;

	return (
		<div className="flex flex-col gap-3">
			{keys ? (
				<>
					<p className="text-sm text-muted-foreground">
						Your desktop runs Mexboard when you press <b>{keys}</b>.
					</p>
					<PressStatus action={action} keys={keys} />
					<Button variant="ghost" size="sm" onClick={() => configure.mutate()}>
						Change keys in your desktop&apos;s settings
					</Button>
				</>
			) : (
				<>
					<Button onClick={() => bind.mutate()} disabled={bind.isPending}>
						Set up shortcuts
					</Button>
					<p className="text-xs text-muted-foreground">
						Your desktop will ask you to confirm the keys, for this and for Paste in order.
					</p>
				</>
			)}
			{error && (
				<p role="alert" className="text-xs text-destructive">
					{error.message}
				</p>
			)}
		</div>
	);
}
