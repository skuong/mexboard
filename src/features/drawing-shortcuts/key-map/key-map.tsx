import { type CommandId, getCommand } from '../commands';
import type { CommandPlace } from '../commands/command';
import type { KeyLayer } from '../keys/binding';
import { LEFT_HALF_ROWS } from '../keys/left-half-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { commandsByCode } from './key-layers';
import { Keycap } from './keycap';

/** How far each row sits to the right of the number row, in key widths. */
const ROW_OFFSETS = [0, 0.5, 0.75, 1.25];
const KEYBOARD_WIDTH = 6.25;

type KeyMapProps = {
	place: CommandPlace;
	layer: KeyLayer;
	/** Codes of the keys to light up, such as the ones held down. */
	litCodes: string[];
	onPressKey: (command: CommandId | null, code: string) => void;
};

/** The left half of the keyboard, with what each key does printed on it. */
export function KeyMap({ place, layer, litCodes, onPressKey }: KeyMapProps) {
	const { keys } = useDrawingKeys();
	const commands = commandsByCode(keys, place, layer);

	return (
		<div className="flex w-full flex-col gap-1">
			{LEFT_HALF_ROWS.map((row, index) => (
				<div
					key={row[0].code}
					className="flex"
					style={{ paddingLeft: `${(ROW_OFFSETS[index] / KEYBOARD_WIDTH) * 100}%` }}
				>
					{row.map(({ code, cap }) => {
						const id = commands.get(code) ?? null;
						return (
							<Keycap
								key={code}
								cap={cap}
								code={code}
								command={id && getCommand(id)}
								isLit={litCodes.includes(code)}
								widthPercent={100 / (KEYBOARD_WIDTH - ROW_OFFSETS[index])}
								onPress={() => onPressKey(id, code)}
							/>
						);
					})}
				</div>
			))}
		</div>
	);
}
