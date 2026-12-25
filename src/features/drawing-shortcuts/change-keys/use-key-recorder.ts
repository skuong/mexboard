import { type HotkeyChord, useHotkeyRecorder } from '@tanstack/react-hotkeys';
import { useState } from 'react';
import { type CommandId, getCommand } from '../commands';
import type { CommandPlace } from '../commands/command';
import { isSameKey, type KeyBinding, withSpace } from '../keys/binding';
import { commandUsing, presetKey } from '../keys/drawing-keys';
import { isSpaceHeld } from '../keys/held-keys-store';
import { useDrawingKeys } from '../settings/use-drawing-keys';

/** Keys that mean the same everywhere, so no command can take them. */
const RESERVED: Record<CommandPlace, Record<string, string>> = {
	drawing: { 'Mod+C': 'Copy', 'Mod+X': 'Cut', 'Mod+V': 'Paste', 'Mod+S': 'Save' },
	presenting: {
		ArrowRight: 'Next',
		ArrowDown: 'Next',
		PageDown: 'Next',
		Enter: 'Next',
		ArrowLeft: 'Previous',
		ArrowUp: 'Previous',
		PageUp: 'Previous',
		Home: 'First slide',
		End: 'Last slide',
		'.': 'Black screen',
	},
};

function whyReserved(place: CommandPlace, chord: HotkeyChord): string | null {
	const reserved = Object.entries(RESERVED[place]).find(([key]) => isSameKey(key, chord));
	if (reserved) return `That key is always ${reserved[1]}.`;
	const isDigit = /^\[Digit\d\]$/.test(chord);
	return place === 'presenting' && isDigit ? 'Numbers jump to a slide.' : null;
}

export type KeyConflict = { binding: KeyBinding; usedBy: CommandId };

/** Waits for a new key for one command, and stops to ask when another command has it. */
export function useKeyRecorder(id: CommandId) {
	const { keys, changeKeys } = useDrawingKeys();
	const [problem, setProblem] = useState<string | null>(null);
	const [conflict, setConflict] = useState<KeyConflict | null>(null);

	const giveKey = (binding: KeyBinding | null) => {
		const usedBy = binding && commandUsing(keys, binding, id);
		setProblem(null);
		if (usedBy) setConflict({ binding, usedBy });
		else changeKeys({ [id]: binding });
	};

	const recorder = useHotkeyRecorder({
		recordBy: 'code',
		validate: (chord) => {
			// Space is held for the key that follows, so it is never a key by itself.
			if (chord === ('[Space]' as HotkeyChord)) return false;
			return whyReserved(getCommand(id).place, chord) ?? true;
		},
		onReject: ({ message }) => setProblem(message ?? null),
		onRecord: (chord) => giveKey(isSpaceHeld() ? withSpace(chord) : chord),
		onClear: () => {
			giveKey(null);
			recorder.stopRecording();
		},
		onCancel: () => setProblem(null),
	});

	const toggle = () => {
		setConflict(null);
		setProblem(null);
		if (recorder.isRecording) recorder.cancelRecording();
		else recorder.startRecording();
	};

	return {
		isRecording: recorder.isRecording,
		problem,
		conflict,
		toggle,
		putBack: () => giveKey(presetKey(keys.preset, id)),
		settleConflict: () => setConflict(null),
	};
}
