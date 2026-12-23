import { SLIDE_TRANSITIONS, type SlideTransition } from '../../model/slide-settings';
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
	onChange: (transition: SlideTransition) => void;
};

/** How a slide arrives from the slide before, each choice playing a small sample of itself. */
export function ArrivalTiles({ value, onChange }: ArrivalTilesProps) {
	return (
		<fieldset className="grid grid-cols-5 gap-1.5">
			<legend className="sr-only">Arrives with</legend>
			{SLIDE_TRANSITIONS.map((transition) => (
				<TileButton
					key={transition}
					label={SHORT_LABELS[transition]}
					picked={transition === value}
					onPick={() => onChange(transition)}
				>
					<i
						data-arrival={transition}
						data-part="out"
						className="arrival-sample absolute inset-[3px_6px] rounded-sm bg-current opacity-30"
					/>
					<i
						data-arrival={transition}
						data-part="in"
						className="arrival-sample absolute inset-[3px_6px] rounded-sm bg-current"
					/>
				</TileButton>
			))}
		</fieldset>
	);
}
