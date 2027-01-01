import type { OutlineSlide_Deserialize } from '@/bindings';
import {
	DEFAULT_SLIDE_SETTINGS,
	type SlideSettings,
} from '@/features/presentation/model/slide-settings';
import type { OutlinePart } from '../outline/outline-part';

type SettingsInEntry = Pick<SlideSettings, 'notes' | 'transition' | 'hidden'>;

export function outlineEntryNow(
	frame: OutlinePart | null,
	settings: SettingsInEntry,
): OutlineSlide_Deserialize | null {
	if (!frame?.outlineEntry) return null;
	const entry = frame.outlineEntry as OutlineSlide_Deserialize;
	const { notes, transition, hidden } = DEFAULT_SLIDE_SETTINGS;
	const changes: Partial<SettingsInEntry> = {};
	if (settings.notes !== (entry.notes ?? notes)) changes.notes = settings.notes;
	if (settings.hidden !== (entry.hidden ?? hidden)) changes.hidden = settings.hidden;
	if (settings.transition !== (entry.transition ?? transition)) {
		changes.transition = settings.transition;
	}
	return { ...entry, ...changes };
}
