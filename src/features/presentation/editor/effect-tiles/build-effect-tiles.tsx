import { BUILD_EFFECTS, type BuildEffect } from '../../model/build-step';
import { EFFECT_LABELS } from '../lib/option-labels';
import { TileButton } from './tile-button';

type BuildEffectTilesProps = { value: BuildEffect; onChange: (effect: BuildEffect) => void };

/** How shapes come in, each choice playing a small sample of itself. */
export function BuildEffectTiles({ value, onChange }: BuildEffectTilesProps) {
	return (
		<fieldset className="grid grid-cols-3 gap-1.5">
			<legend className="sr-only">Effect</legend>
			{BUILD_EFFECTS.map((effect) => (
				<TileButton
					key={effect}
					label={EFFECT_LABELS[effect]}
					picked={effect === value}
					onPick={() => onChange(effect)}
				>
					<i
						data-effect={effect}
						className={
							effect === 'sketchIn'
								? 'effect-sample block h-3 w-[18px] rounded-sm border-2 border-current'
								: 'effect-sample block h-3 w-[18px] rounded-sm bg-current'
						}
					/>
				</TileButton>
			))}
		</fieldset>
	);
}
