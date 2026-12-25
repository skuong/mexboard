import { useState } from 'react';
import { COMMAND_IDS, type CommandId, getCommand } from '../commands';
import { codeOf } from '../keys/binding';
import { currentKey } from '../keys/drawing-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';

function groupCommands(ids: CommandId[]): [string, CommandId[]][] {
	const groups = new Map<string, CommandId[]>();
	for (const id of ids) {
		const { group } = getCommand(id);
		groups.set(group, [...(groups.get(group) ?? []), id]);
	}
	return [...groups];
}

/** Finds commands by name, or every command on one key with or without Shift and Space. */
export function useKeySearch() {
	const { keys } = useDrawingKeys();
	const [words, setWords] = useState('');
	const [code, setCode] = useState<string | null>(null);

	const isFound = (id: CommandId) => {
		if (!code) return getCommand(id).label.toLowerCase().includes(words.trim().toLowerCase());
		const binding = currentKey(keys, id);
		return binding !== null && codeOf(binding) === code;
	};

	return {
		groups: groupCommands(COMMAND_IDS.filter(isFound)),
		words,
		code,
		searchWords: (next: string) => {
			setCode(null);
			setWords(next);
		},
		searchKey: (next: string | null) => {
			setWords('');
			setCode(next);
		},
	};
}

export type KeySearch = ReturnType<typeof useKeySearch>;
