import { Settings2, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { CommandIdIn } from '../commands';
import type { CommandPlace } from '../commands/command';
import type { KeyLayer } from '../keys/binding';
import { useHeldKeysStore } from '../keys/held-keys-store';
import { useShortcutViewStore } from '../settings/shortcut-view-store';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { useKeyLabels } from '../settings/use-key-labels';
import { CurrentAction } from './current-action';
import { LAYER_NAMES, LAYERS_IN } from './key-layers';
import { KeyMap } from './key-map';

type KeyMapDockProps<Place extends CommandPlace> = {
	place: Place;
	/** Runs a key's command when the key is pressed on screen. */
	onRun: (id: CommandIdIn<Place>) => void;
};

function heldLayer(codes: string[]): KeyLayer | null {
	if (codes.includes('Space')) return 'space';
	return codes.some((code) => code.startsWith('Shift')) ? 'shift' : null;
}

/** The key map at the bottom of the window. It follows the keys held down. */
export function KeyMapDock<Place extends CommandPlace>({ place, onRun }: KeyMapDockProps<Place>) {
	const { keys, toggleKeyMap } = useDrawingKeys();
	const { withKey } = useKeyLabels();
	const heldCodes = useHeldKeysStore((state) => state.codes);
	const openChangeKeys = useShortcutViewStore((state) => state.setChangeKeysOpen);
	const [pickedLayer, setPickedLayer] = useState<KeyLayer>('press');
	if (!keys.showsKeyMap) return null;

	const layers = LAYERS_IN[place];
	const held = heldLayer(heldCodes);
	const layer = held && layers.includes(held) ? held : pickedLayer;

	return (
		<section
			aria-label="Key map"
			className="flex shrink-0 items-stretch gap-6 border-t bg-background p-3 text-foreground"
		>
			<div className="w-[34rem] shrink-0">
				<KeyMap
					place={place}
					layer={layer}
					litCodes={heldCodes}
					onPressKey={(id) => id && onRun(id as CommandIdIn<Place>)}
				/>
			</div>
			<div className="flex min-w-0 flex-1 flex-col items-start justify-between gap-2">
				{layers.length > 1 && (
					<ToggleGroup
						value={[layer]}
						onValueChange={([next]) => next && setPickedLayer(next as KeyLayer)}
						variant="outline"
						size="sm"
					>
						{layers.map((each) => (
							<ToggleGroupItem key={each} value={each} className="px-3">
								{LAYER_NAMES[each]}
							</ToggleGroupItem>
						))}
					</ToggleGroup>
				)}
				<CurrentAction place={place} layer={layer} />
			</div>
			<div className="flex items-start gap-1">
				{place === 'drawing' && (
					<Button variant="ghost" size="sm" onClick={() => openChangeKeys(true)}>
						<Settings2 data-icon="inline-start" />
						Change keys
					</Button>
				)}
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Hide the key map"
					title={withKey(
						'Hide the key map',
						place === 'drawing' ? 'showKeys' : 'showPresenterKeys',
					)}
					onClick={toggleKeyMap}
				>
					<X />
				</Button>
			</div>
		</section>
	);
}
