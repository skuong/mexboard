import { presentationActions } from '@/features/presentation/present/lib/presentation-actions';
import { presenterToolActions } from '@/features/presentation/present/lib/presenter-tool-actions';
import { usePresentationSessionStore } from '@/features/presentation/stores/presentation-session-store';
import type { PresentingCommandId } from '../commands/presenting-commands';
import { useShortcutViewStore } from '../settings/shortcut-view-store';

type RunnableCommandId = Exclude<PresentingCommandId, 'showPresenterKeys'>;

const ACTIONS: Record<RunnableCommandId, () => void> = {
	nextStep: presentationActions.next,
	previousStep: presentationActions.previous,
	presenterPen: () => presenterToolActions.toggle('pen'),
	presenterLaser: presenterToolActions.toggleLaser,
	clearInk: () => presentationActions.setInk([]),
	undoInk: () =>
		presentationActions.setInk(usePresentationSessionStore.getState().shared.ink.slice(0, -1)),
	closeUp: () => presenterToolActions.toggle('zoom'),
	overview: presenterToolActions.toggleOverview,
	blackScreen: presentationActions.toggleBlackout,
	pauseTimer: presentationActions.toggleTimerPause,
	openPresenter: presentationActions.openPresenter,
};

/** Runs any presenting command but showing the key map, which is a setting. */
export function runPresentingCommand(id: RunnableCommandId) {
	useShortcutViewStore.getState().setLastCommand(id);
	ACTIONS[id]();
}
