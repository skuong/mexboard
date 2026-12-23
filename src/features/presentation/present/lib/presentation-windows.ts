import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import { availableMonitors, currentMonitor, type Monitor } from '@tauri-apps/api/window';
import { AUDIENCE_WINDOW_LABEL, PRESENTER_WINDOW_LABEL } from './presentation-events';

export type PresentationRole = 'audience' | 'presenter';

const presentationUrl = (role: PresentationRole) => `index.html#/present?role=${role}`;

/**
 * Opens the audience window full screen and, with a second display, the
 * presenter window on the display the drawing is on. On Wayland the
 * desktop picks where windows go, so the display can't always be chosen.
 */
export async function openPresentationWindows() {
	await closePresentationWindows();
	const [monitors, here] = await Promise.all([availableMonitors(), currentMonitor()]);
	const elsewhere = monitors.find((monitor) => monitor.name !== here?.name);

	new WebviewWindow(AUDIENCE_WINDOW_LABEL, {
		url: presentationUrl('audience'),
		title: 'Presentation',
		fullscreen: true,
		decorations: false,
		focus: true,
		...logicalPosition(elsewhere ?? here),
	});
	if (elsewhere) await openPresenterWindow(here);
}

/** A rehearsal needs no room: only the presenter view opens, on this display. */
export async function openRehearsalWindow() {
	await closePresentationWindows();
	await openPresenterWindow(await currentMonitor());
}

export async function openPresenterWindow(monitor?: Monitor | null) {
	const existing = await WebviewWindow.getByLabel(PRESENTER_WINDOW_LABEL);
	if (existing) {
		await existing.setFocus();
		return;
	}
	new WebviewWindow(PRESENTER_WINDOW_LABEL, {
		url: presentationUrl('presenter'),
		title: 'Presenter view',
		maximized: true,
		focus: true,
		...logicalPosition(monitor ?? null),
	});
}

export async function closePresentationWindows() {
	for (const label of [AUDIENCE_WINDOW_LABEL, PRESENTER_WINDOW_LABEL]) {
		const window = await WebviewWindow.getByLabel(label);
		await window?.destroy();
	}
}

function logicalPosition(monitor: Monitor | null | undefined) {
	if (!monitor) return {};
	const { x, y } = monitor.position.toLogical(monitor.scaleFactor);
	return { x, y };
}
