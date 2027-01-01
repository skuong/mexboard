export type CommandPlace = 'drawing' | 'presenting';

export type Command = {
	label: string;
	keyLabel: string;
	place: CommandPlace;
	group: string;
	standard: string | null;
	leftHand: string | null;
};

type CommandInGroup = Omit<Command, 'place' | 'group'>;

export function commandGroup<Id extends string>(
	place: CommandPlace,
	group: string,
	commands: Record<Id, CommandInGroup>,
): Record<Id, Command> {
	const entries = Object.entries<CommandInGroup>(commands).map(([id, command]) => [
		id,
		{ ...command, place, group },
	]);
	return Object.fromEntries(entries) as Record<Id, Command>;
}
