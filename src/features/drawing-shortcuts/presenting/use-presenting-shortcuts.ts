import type { PresentationRole } from '@/features/presentation/present/lib/presentation-windows';
import type { CommandId } from '../commands';
import type { PresentingCommandId } from '../commands/presenting-commands';
import { handledKeys } from '../keys/handled-keys';
import { useHeldKeys } from '../keys/use-held-keys';
import { useShortcutKeys } from '../keys/use-shortcut-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { runPresentingCommand } from './run-presenting-command';

/** What works in the room's window too. The rest needs the presenter's tools on screen. */
const WORKS_FOR_AUDIENCE = new Set<CommandId | null>([
	'nextStep',
	'previousStep',
	'presenterLaser',
	'blackScreen',
	'openPresenter',
]);

/** The keys a person can change for a presentation window. */
export function usePresentingShortcuts(role: PresentationRole) {
	const { keys, toggleKeyMap } = useDrawingKeys();
	useHeldKeys();

	useShortcutKeys<PresentingCommandId>({
		handled: handledKeys(keys, 'presenting').filter(
			({ command }) => role === 'presenter' || WORKS_FOR_AUDIENCE.has(command),
		),
		togglesSlideGrid: 'overview',
		run: (id) => (id === 'showPresenterKeys' ? toggleKeyMap() : runPresentingCommand(id)),
	});
}
