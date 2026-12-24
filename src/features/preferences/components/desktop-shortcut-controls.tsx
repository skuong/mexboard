import type { HotkeyChord } from '@tanstack/react-hotkeys';
import type { GlobalShortcutAction, GlobalShortcutStatus } from '@/bindings';
import { Button } from '@/components/ui/button';
import { RecordKeysButton } from '@/features/hotkey/components/record-keys-button';
import { TakeKeysOffer } from '@/features/hotkey/components/take-keys-offer';
import { useAddDesktopShortcut } from '@/features/hotkey/hooks/use-add-desktop-shortcut';
import { usePortalShortcuts } from '@/features/hotkey/hooks/use-portal-shortcuts';
import { useRemoveDesktopShortcut } from '@/features/hotkey/hooks/use-remove-desktop-shortcut';
import { DESKTOP_SHORTCUT_PAGES } from '@/features/hotkey/lib/desktop-shortcut-pages';
import { CopyableCommand } from '@/features/preferences/components/copyable-command';

/** How to set up or change a desktop's shortcut, the way that desktop allows. */
export function DesktopShortcutControls({
	action,
	status,
}: {
	action: GlobalShortcutAction;
	status: GlobalShortcutStatus;
}) {
	const page = status.desktopSetup && DESKTOP_SHORTCUT_PAGES[status.desktopSetup];
	if (page) {
		return (
			<AddToDesktopControls
				action={action}
				desktopName={page.desktopName}
				isAdded={status.keys !== null}
			/>
		);
	}
	if (status.desktopSetup === 'portal')
		return <PortalControls isSetUp={!!status.keysDescription} />;
	return (
		<>
			<span className="text-xs text-muted-foreground">
				Add a shortcut in your desktop&apos;s keyboard settings that runs:
			</span>
			{status.desktopCommand && <CopyableCommand command={status.desktopCommand} />}
		</>
	);
}

function AddToDesktopControls({
	action,
	desktopName,
	isAdded,
}: {
	action: GlobalShortcutAction;
	desktopName: string;
	isAdded: boolean;
}) {
	const addShortcut = useAddDesktopShortcut();
	const removeShortcut = useRemoveDesktopShortcut();
	const add = (keys: HotkeyChord) => addShortcut.mutate({ action, keys });
	const takeKeysAndAdd = () => {
		const refusedKeys = addShortcut.variables?.keys;
		if (refusedKeys) addShortcut.mutate({ action, keys: refusedKeys, takeKeys: true });
	};

	return (
		<>
			<div className="flex justify-between">
				<RecordKeysButton label={`Set keys in ${desktopName}`} onRecord={add} />
				{isAdded && (
					<Button variant="ghost" size="sm" onClick={() => removeShortcut.mutate(action)}>
						Remove from {desktopName}
					</Button>
				)}
			</div>
			<TakeKeysOffer error={addShortcut.error} onTakeKeys={takeKeysAndAdd} />
			{removeShortcut.error && (
				<span role="alert" className="text-xs text-destructive">
					{removeShortcut.error.message}
				</span>
			)}
		</>
	);
}

function PortalControls({ isSetUp }: { isSetUp: boolean }) {
	const { bind, configure } = usePortalShortcuts();
	const error = bind.error ?? configure.error;

	return (
		<>
			<Button
				variant="ghost"
				size="sm"
				onClick={() => (isSetUp ? configure.mutate() : bind.mutate())}
			>
				{isSetUp ? "Change keys in your desktop's settings" : 'Set up with your desktop'}
			</Button>
			{error && (
				<span role="alert" className="text-xs text-destructive">
					{error.message}
				</span>
			)}
		</>
	);
}
