import type { JSONContent } from '@tiptap/core';
import { z } from 'zod';
import { SETTLING_EASINGS, type SettlingEasing } from './easing';

export const SLIDE_SETTINGS_KEY = 'mexboardSlide';

export const SLIDE_TRANSITIONS = ['cut', 'fade', 'fly', 'zoom', 'morph'] as const;
export type SlideTransition = (typeof SLIDE_TRANSITIONS)[number];

export type SlideSettings = {
	/** Position in the deck; null until the slide is first reordered. */
	order: number | null;
	transition: SlideTransition;
	transitionMs: number;
	transitionEasing: SettlingEasing;
	/** The notes as plain text, read by exports, the phone remote and older versions. */
	notes: string;
	/** The notes with their formatting, as a TipTap document; null in files saved before it. */
	richNotes: JSONContent | null;
	hidden: boolean;
};

export const DEFAULT_SLIDE_SETTINGS: SlideSettings = {
	order: null,
	transition: 'fade',
	transitionMs: 500,
	transitionEasing: 'automatic',
	notes: '',
	richNotes: null,
	hidden: false,
};

// Files can come from anywhere, so every field falls back on its own.
const slideSettingsSchema = z.object({
	order: z.number().int().nullable().catch(DEFAULT_SLIDE_SETTINGS.order),
	transition: z.enum(SLIDE_TRANSITIONS).catch(DEFAULT_SLIDE_SETTINGS.transition),
	transitionMs: z.number().min(0).max(5000).catch(DEFAULT_SLIDE_SETTINGS.transitionMs),
	transitionEasing: z.enum(SETTLING_EASINGS).catch(DEFAULT_SLIDE_SETTINGS.transitionEasing),
	notes: z.string().catch(DEFAULT_SLIDE_SETTINGS.notes),
	// Checked node by node when the notes open, so only the outer shape is checked here.
	richNotes: z
		.looseObject({ type: z.literal('doc') })
		.nullable()
		.catch(null),
	hidden: z.boolean().catch(DEFAULT_SLIDE_SETTINGS.hidden),
});

type WithCustomData = { customData?: Record<string, unknown> };

export function readSlideSettings(frame: WithCustomData): SlideSettings {
	const stored = frame.customData?.[SLIDE_SETTINGS_KEY];
	if (typeof stored !== 'object' || stored === null) return { ...DEFAULT_SLIDE_SETTINGS };
	return slideSettingsSchema.parse({ ...DEFAULT_SLIDE_SETTINGS, ...stored });
}

export function withSlideSettings(
	frame: WithCustomData,
	changes: Partial<SlideSettings>,
): Record<string, unknown> {
	return {
		...frame.customData,
		[SLIDE_SETTINGS_KEY]: { ...readSlideSettings(frame), ...changes },
	};
}
