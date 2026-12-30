import type { SettlingEasing } from '../../model/easing';
import { SLIDE_TRANSITIONS, type SlideTransition } from '../../model/slide-settings';
import { cssEasing, transitionCurve } from '../../player/lib/easing-curve';
import { TileButton } from './tile-button';

const SHORT_LABELS: Record<SlideTransition, string> = {
	cut: 'Cut',
	fade: 'Fade',
	fly: 'Fly',
	zoom: 'Zoom',
	morph: 'Morph',
};

type ArrivalTilesProps = {
	value: SlideTransition;
	easing: SettlingEasing;
	onChange: (transition: SlideTransition) => void;
};

export function ArrivalTiles({ value, easing, onChange }: ArrivalTilesProps) {
	return (
		<fieldset className="grid grid-cols-5 gap-1.5">
			<legend className="sr-only">Arrives with</legend>
			{SLIDE_TRANSITIONS.map((transition) => {
				const picked = transition === value;
				const sampleEasing = picked ? easing : 'automatic';
				return (
					<TileButton
						key={transition}
						label={SHORT_LABELS[transition]}
						picked={picked}
						onPick={() => onChange(transition)}
					>
						{/* The key makes the sample play again when the easing changes. */}
						<ArrivalSample key={sampleEasing} transition={transition} easing={sampleEasing} />
					</TileButton>
				);
			})}
		</fieldset>
	);
}

type ArrivalSampleProps = { transition: SlideTransition; easing: SettlingEasing };

function ArrivalSample({ transition, easing }: ArrivalSampleProps) {
	const animationTimingFunction = cssEasing(
		transitionCurve({ transition, transitionEasing: easing }),
	);
	return (
		<>
			<i
				data-arrival={transition}
				data-part="out"
				className="arrival-sample absolute inset-[3px_6px] rounded-sm bg-current opacity-30"
				style={{ animationTimingFunction }}
			/>
			<i
				data-arrival={transition}
				data-part="in"
				className="arrival-sample absolute inset-[3px_6px] rounded-sm bg-current"
				style={{ animationTimingFunction }}
			/>
		</>
	);
}
