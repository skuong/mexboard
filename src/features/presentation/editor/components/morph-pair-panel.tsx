import { Link2, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { readMorphKey } from '../../model/morph-key';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { pairForMorph } from '../lib/morph-edits';
import type { MorphEnd } from '../lib/selection-target';
import { updateSlideSettings } from '../lib/slide-edits';
import { Panel } from './editor-panel';

type MorphPairPanelProps = { earlier: MorphEnd; later: MorphEnd };

/** Pairs a shape on one slide with a shape on the next, so Morph moves one into the other. */
export function MorphPairPanel({ earlier, later }: MorphPairPanelProps) {
	const api = usePresentationEditorStore((state) => state.api);
	if (!api) return null;

	const paired = readMorphKey(earlier.element) === readMorphKey(later.element);
	const nextToEachOther = later.slideIndex === earlier.slideIndex + 1;
	const arrivesByMorph = later.slide.settings.transition === 'morph';
	const from = `slide ${earlier.slideIndex + 1}`;
	const to = `slide ${later.slideIndex + 1}`;

	return (
		<Panel title={paired ? 'These shapes are paired for Morph' : 'Pair for Morph'}>
			<p className="text-sm text-muted-foreground">
				{nextToEachOther
					? `When ${to} arrives by Morph, the shape on ${from} moves and resizes into the other.`
					: `Morph only plays between slides next to each other, and ${from} and ${to} aren't.`}
			</p>
			{!paired && (
				<Button size="sm" onClick={() => pairForMorph(api, earlier.element, later.element)}>
					<Link2 data-icon="inline-start" />
					Pair these shapes
				</Button>
			)}
			{nextToEachOther && !arrivesByMorph && (
				<Button
					size="sm"
					variant="outline"
					onClick={() => updateSlideSettings(api, later.slide.frameId, { transition: 'morph' })}
				>
					<Shuffle data-icon="inline-start" />
					Make {to} arrive with Morph
				</Button>
			)}
		</Panel>
	);
}
