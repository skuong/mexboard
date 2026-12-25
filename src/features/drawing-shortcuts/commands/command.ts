/** Where a command's key works. The same key may mean something else in the other place. */
export type CommandPlace = 'drawing' | 'presenting';

export type Command = {
	label: string;
	/** Fits on a key of the on-screen keyboard. */
	keyLabel: string;
	place: CommandPlace;
	group: string;
	/** The key it always had, or null when it had none. */
	standard: string | null;
	/** `Space+` means "while Space is held". `[KeyD]` is a key's place, whatever it types. */
	leftHand: string | null;
};

type CommandInGroup = Omit<Command, 'place' | 'group'>;

/** Fills in what every command of one group shares. */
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
