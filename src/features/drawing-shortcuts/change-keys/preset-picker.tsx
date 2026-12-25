import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { PRESET_IDS, PRESETS } from '../keys/drawing-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';

/** Switches the whole keyboard at once. Each preset remembers its own changes. */
export function PresetPicker() {
	const { keys, pickPreset, resetPreset } = useDrawingKeys();
	const groupName = useId();
	const changeCount = Object.keys(keys.changes[keys.preset]).length;

	return (
		<fieldset className="flex flex-col gap-2">
			<legend className="px-1 pb-1.5 text-xs font-medium text-muted-foreground">Preset</legend>
			<div className="grid gap-2 @md:grid-cols-2">
				{PRESET_IDS.map((id) => (
					<label
						key={id}
						className={cn(
							'flex cursor-pointer flex-col gap-0.5 rounded-xl border bg-card p-3 has-focus-visible:ring-2 has-focus-visible:ring-ring',
							id === keys.preset && 'border-foreground ring-1 ring-foreground',
						)}
					>
						<input
							type="radio"
							name={groupName}
							aria-label={PRESETS[id].name}
							className="sr-only"
							checked={id === keys.preset}
							onChange={() => pickPreset(id)}
						/>
						<span className="text-sm font-semibold">{PRESETS[id].name}</span>
						<span className="text-xs text-muted-foreground">{PRESETS[id].about}</span>
					</label>
				))}
			</div>
			{changeCount > 0 && (
				<p className="flex items-center justify-between gap-2 px-1 text-sm">
					{changeCount === 1 ? '1 key changed' : `${changeCount} keys changed`}
					<Button variant="outline" size="sm" onClick={resetPreset}>
						Reset to {PRESETS[keys.preset].name}
					</Button>
				</p>
			)}
		</fieldset>
	);
}
