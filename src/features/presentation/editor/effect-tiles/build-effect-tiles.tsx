import { cn } from 'cn';
import { BUILD_EFFECTS, type BuildEffect } from '../../model/build-step';
import type { Easing } from '../../model/easing';
import { cssEasing, effectCurve } from '../../player/lib/easing-curve';
import { EFFECT_LABELS } from '../lib/option-labels';
import { TileButton } from './tile-button';

type BuildEffectTilesProps = {
	value: BuildEffect;
	easing: Easing;
	onChange: (effect: BuildEffect) => void;
};

export function BuildEffectTiles({ value, easing, onChange }: BuildEffectTilesProps) {
	return (
		<fieldset className="grid grid-cols-3 gap-1.5">
			<legend className="sr-only">Effect</legend>
			{BUILD_EFFECTS.map((effect) => {
				const picked = effect === value;
				const sampleEasing = picked ? easing : 'automatic';
				return (
					<TileButton
						key={effect}
						label={EFFECT_LABELS[effect]}
						picked={picked}
						onPick={() => onChange(effect)}
					>
						{/* The key makes the sample play again when the easing changes. */}
						<EffectSample key={sampleEasing} effect={effect} easing={sampleEasing} />
					</TileButton>
				);
			})}
		</fieldset>
	);
}

function EffectSample({ effect, easing }: { effect: BuildEffect; easing: Easing }) {
	return (
		<i
			data-effect={effect}
			className={cn(
				'effect-sample block h-3 w-[18px] rounded-sm',
				effect === 'sketchIn' ? 'border-2 border-current' : 'bg-current',
			)}
			style={{ animationTimingFunction: cssEasing(effectCurve({ effect, easing })) }}
		/>
	);
}
