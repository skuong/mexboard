import { type UseHotkeyDefinition, useHotkeys } from '@tanstack/react-hotkeys';
import { isPressMeantForExcalidraw } from '../drawing/excalidraw-keys';
import { chordOf, isFunctionKey, needsSpace } from './binding';
import type { HandledKey } from './handled-keys';
import { isSpaceHeld } from './held-keys-store';
import { isSlideGridOpen, isSomethingOpen } from './press-target';

type ShortcutKeysOptions<Id> = {
	handled: HandledKey[];
	/** Repeats while its key is held, as undo does. */
	repeats?: readonly Id[];
	/** Closes the grid of all slides as well as opening it. */
	togglesSlideGrid: Id;
	run: (id: Id, event: KeyboardEvent) => void;
};

/** Registers the handled keys ahead of everything else in the window. */
export function useShortcutKeys<Id extends HandledKey['command']>({
	handled,
	repeats = [],
	togglesSlideGrid,
	run,
}: ShortcutKeysOptions<Id>) {
	const canRun = (id: Id) => !isSomethingOpen() || (id === togglesSlideGrid && isSlideGridOpen());

	const definitions = handled.map(({ binding, command }): UseHotkeyDefinition => {
		const id = command as Id;
		return {
			hotkey: chordOf(binding),
			callback: (event: KeyboardEvent) => {
				if (id === null || !canRun(id)) return;
				if (!event.repeat || repeats.includes(id)) run(id, event);
			},
			options: {
				// F5 reloads the page where nothing takes it, so it is always taken, even from a text box.
				ignoreInputs: !isFunctionKey(binding),
				enabled: () =>
					!isPressMeantForExcalidraw() &&
					needsSpace(binding) === isSpaceHeld() &&
					(isFunctionKey(binding) || canRun(id)),
			},
		};
	});
	useHotkeys(definitions, { capture: true, conflictBehavior: 'allow' });
}
