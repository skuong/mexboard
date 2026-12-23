import { type HotkeyChord, useFormatForDisplay } from '@tanstack/react-hotkeys';
import { ClipboardPaste, Keyboard, type LucideIcon } from 'lucide-react';
import type { GlobalShortcutAction, GlobalShortcutStatus } from '@/bindings';
import { AddToDesktopSetup } from '@/features/first-run/components/add-to-desktop-setup';
import { ManualShortcutSteps } from '@/features/first-run/components/manual-shortcut-steps';
import { PortalSetup } from '@/features/first-run/components/portal-setup';
import { PressStatus } from '@/features/first-run/components/press-status';
import { useGlobalShortcutStatus } from '@/features/hotkey/hooks/use-global-shortcut-status';
import { DESKTOP_SHORTCUT_PAGES } from '@/features/hotkey/lib/desktop-shortcut-pages';

const STEP_TEXT: Record<
	GlobalShortcutAction,
	{ icon: LucideIcon; title: string; description: string }
> = {
	toggleWindowVisibility: {
		icon: Keyboard,
		title: 'Open Mexboard with a shortcut',
		description: 'Bring up your clipboard history from any app.',
	},
	pasteHistoryInOrder: {
		icon: ClipboardPaste,
		title: 'Paste in order',
		description:
			'Each press pastes the next older clip into the app you are in. Skip this if you only want the window.',
	},
};

/** One shortcut's setup, done the way this system allows. */
export function ShortcutStep({ action }: { action: GlobalShortcutAction }) {
	const { data: status } = useGlobalShortcutStatus(action);
	const { icon: Icon, title, description } = STEP_TEXT[action];

	return (
		<div className="flex flex-col gap-4">
			<div className="flex size-11 items-center justify-center rounded-2xl bg-muted">
				<Icon className="size-5.5" />
			</div>
			<div className="flex flex-col gap-1.5">
				<h1 className="text-xl font-bold leading-tight">{title}</h1>
				<p className="text-sm text-muted-foreground">{description}</p>
			</div>
			{status && <SetupForStatus action={action} status={status} />}
		</div>
	);
}

function SetupForStatus({
	action,
	status,
}: {
	action: GlobalShortcutAction;
	status: GlobalShortcutStatus;
}) {
	const formatForDisplay = useFormatForDisplay();

	const desktopPage = status.desktopSetup && DESKTOP_SHORTCUT_PAGES[status.desktopSetup];
	if (desktopPage) {
		return <AddToDesktopSetup action={action} status={status} page={desktopPage} />;
	}
	if (status.desktopSetup === 'portal') {
		return <PortalSetup action={action} status={status} />;
	}
	if (status.owner === 'desktop') {
		return (
			<>
				<ManualShortcutSteps
					command={status.desktopCommand ?? ''}
					settingsPath="your desktop's keyboard settings"
				/>
				<PressStatus action={action} keys="your shortcut" />
			</>
		);
	}
	const keys = formatForDisplay((status.keys ?? '') as HotkeyChord);
	if (!status.isRegistered) {
		return (
			<p role="alert" className="text-sm text-destructive">
				{keys} couldn&apos;t be set up. Another app may be using it. Pick other keys in Settings
				&gt; Shortcuts.
			</p>
		);
	}
	return <PressStatus action={action} keys={keys} />;
}
