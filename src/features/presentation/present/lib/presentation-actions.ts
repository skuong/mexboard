import { emit } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import type { SceneRect } from '../../model/deck';
import { resetTimer, togglePause } from '../../model/presentation-timer';
import { movedBack, movedForward, movedToSlide } from '../../model/presenting-moves';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { runBeforeEndTasks } from './before-end';
import {
	type InkStroke,
	type LaserMessage,
	PresentationEvent,
	type SharedPresentationState,
	type StateMessage,
} from './presentation-events';
import { openPresenterWindow } from './presentation-windows';

/** Changes what every presentation window shows: here at once, the others by event. */
function changeShared(change: (shared: SharedPresentationState) => SharedPresentationState) {
	const store = usePresentationSessionStore.getState();
	const shared = change(store.shared);
	store.setShared(shared);
	const message: StateMessage = { from: getCurrentWindow().label, state: shared };
	void emit(PresentationEvent.state, message);
}

function slides() {
	return usePresentationSessionStore.getState().show?.slides ?? [];
}

export const presentationActions = {
	next: () => changeShared((shared) => movedForward(shared, slides())),
	previous: () => changeShared((shared) => movedBack(shared, slides())),
	goToSlide: (slideIndex: number) =>
		changeShared((shared) => movedToSlide(shared, slides(), slideIndex)),
	/** Starts the deck again from its first slide, with the timer back at zero. */
	restart: () =>
		changeShared((shared) => ({
			...movedToSlide(shared, slides(), 0),
			timer: resetTimer(shared.timer, Date.now()),
		})),
	/** Draws over the current slide for everyone, or clears the drawing with an empty list. */
	setInk: (ink: InkStroke[]) => changeShared((shared) => ({ ...shared, ink })),
	/** Zooms everyone's view into part of the slide, or back out with null. */
	setZoom: (zoom: SceneRect | null) => changeShared((shared) => ({ ...shared, zoom })),
	toggleBlackout: () => changeShared((shared) => ({ ...shared, blackout: !shared.blackout })),
	toggleLaser: () => changeShared((shared) => ({ ...shared, laserOn: !shared.laserOn })),
	setLaserOn: (laserOn: boolean) => changeShared((shared) => ({ ...shared, laserOn })),
	/**
	 * Moves the laser to a point in scene coordinates, here and in the other
	 * windows. A point that glides moves the dot smoothly, for the phone remote.
	 */
	pointLaser: (point: { x: number; y: number }, glides = false) => {
		usePresentationSessionStore.getState().setLaser({ ...point, glides, at: Date.now() });
		const message: LaserMessage = { from: getCurrentWindow().label, ...point, glides };
		void emit(PresentationEvent.laser, message);
	},
	toggleTimerPause: () =>
		changeShared((shared) => ({ ...shared, timer: togglePause(shared.timer, Date.now()) })),
	resetTimer: () =>
		changeShared((shared) => ({ ...shared, timer: resetTimer(shared.timer, Date.now()) })),
	/** Sends this window's state to the others, such as to a window that just opened. */
	shareState: () => changeShared((shared) => shared),
	openPresenter: () => void openPresenterWindow(),
	/** Closes every presentation window and returns to the drawing. */
	end: async () => {
		await emit(PresentationEvent.end);
		await runBeforeEndTasks();
		await getCurrentWindow().destroy();
	},
};
