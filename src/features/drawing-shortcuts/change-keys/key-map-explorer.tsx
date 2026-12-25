import { useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { CommandPlace } from '../commands/command';
import { LAYER_NAMES } from '../key-map/key-layers';
import { KeyMap } from '../key-map/key-map';
import type { KeyLayer } from '../keys/binding';
import { useHeldKeysStore } from '../keys/held-keys-store';
import type { KeySearch } from './use-key-search';

const MAPS: { name: string; place: CommandPlace; layer: KeyLayer }[] = [
	{ name: LAYER_NAMES.press, place: 'drawing', layer: 'press' },
	{ name: LAYER_NAMES.shift, place: 'drawing', layer: 'shift' },
	{ name: LAYER_NAMES.space, place: 'drawing', layer: 'space' },
	{ name: 'Presenting', place: 'presenting', layer: 'press' },
];

/** The key map as a way to find commands: pick a key to list what it does. */
export function KeyMapExplorer({ search }: { search: KeySearch }) {
	const heldCodes = useHeldKeysStore((state) => state.codes);
	const [map, setMap] = useState(MAPS[0]);

	return (
		<div className="grid items-center gap-5 rounded-xl border bg-card p-4 @3xl:grid-cols-[minmax(0,1fr)_22rem]">
			<KeyMap
				place={map.place}
				layer={map.layer}
				litCodes={search.code ? [search.code, ...heldCodes] : heldCodes}
				onPressKey={(_command, code) => search.searchKey(code)}
			/>
			<div className="flex flex-col gap-3">
				<ToggleGroup
					value={[map.name]}
					onValueChange={([name]) => setMap(MAPS.find((each) => each.name === name) ?? map)}
					variant="outline"
					size="sm"
				>
					{MAPS.map(({ name }) => (
						<ToggleGroupItem key={name} value={name}>
							{name}
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				<p className="text-sm text-muted-foreground">
					Pick a key to see its commands. Faded keys are free.
				</p>
			</div>
		</div>
	);
}
