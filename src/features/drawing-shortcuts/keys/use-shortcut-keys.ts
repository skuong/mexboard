import { type UseHotkeyDefinition, useHotkeys } from '@tanstack/react-hotkeys';
import { isPressMeantForExcalidraw } from '../drawing/excalidraw-keys';
import { chordOf, isFunctionKey, needsSpace } from './binding';
import type { HandledKey } from './handled-keys';
import { isSpaceHeld } from './held-keys-store';
import { isSlideGridOpen, isSomethingOpen } from './press-target';

type ShortcutKeysOptions<Id> = {
	handled: HandledKey[];
	repeats?: readonly Id[];
	togglesSlideGrid: Id;
	run: (id: Id, event: KeyboardEvent) => void;
};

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
