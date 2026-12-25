import type { Command, CommandPlace } from './command';
import { DRAWING_COMMANDS } from './drawing-commands';
import { MOVING_COMMANDS } from './moving-commands';
import { PRESENTING_COMMANDS, type PresentingCommandId } from './presenting-commands';

export const COMMANDS = { ...DRAWING_COMMANDS, ...MOVING_COMMANDS, ...PRESENTING_COMMANDS };

export type CommandId = keyof typeof COMMANDS;
export type DrawingCommandId = Exclude<CommandId, PresentingCommandId>;

export const COMMAND_IDS = Object.keys(COMMANDS) as CommandId[];

export const getCommand = (id: CommandId): Command => COMMANDS[id];

export const isCommandId = (id: string): id is CommandId => id in COMMANDS;

type CommandIdByPlace = { drawing: DrawingCommandId; presenting: PresentingCommandId };

export type CommandIdIn<Place extends CommandPlace> = CommandIdByPlace[Place];

export const commandIdsIn = <Place extends CommandPlace>(place: Place) =>
	COMMAND_IDS.filter((id) => getCommand(id).place === place) as CommandIdIn<Place>[];
