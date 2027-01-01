import { z } from 'zod';
import type { SlideLayout, SlideTheme } from '@/bindings';

export const OUTLINE_PART_KEY = 'mexboardOutline';

export const PART_ROLES = [
	'slide',
	'title',
	'subtitle',
	'bullet',
	'cardTitle',
	'cardText',
	'icon',
	'diagram',
	'background',
	'decoration',
	'chart',
	'number',
	'side',
	'step',
	'stepNumber',
	'picture',
	'label',
	'drawn',
] as const;
export const CONTENT_ROLES: readonly PartRole[] = [
	'chart',
	'number',
	'side',
	'step',
	'label',
	'drawn',
];
export type PartRole = (typeof PART_ROLES)[number];

export type OutlinePart = {
	slideKey: string;
	role: PartRole;
	layout?: SlideLayout;
	theme?: SlideTheme;
	diagram?: string;
	fingerprint?: string;
	icon?: string;
	item?: number;
	wordsBeforeCapitals?: string;
	outlineEntry?: unknown;
};

const outlinePartSchema = z.object({
	slideKey: z.string().min(1),
	role: z.enum(PART_ROLES),
	layout: z
		.enum([
			'title',
			'section',
			'bullets',
			'cards',
			'diagram',
			'chart',
			'number',
			'compare',
			'steps',
			'picture',
			'free',
		])
		.optional(),
	theme: z.enum(['sketch', 'clean', 'night', 'poster']).optional(),
	diagram: z.string().optional(),
	fingerprint: z.string().optional(),
	icon: z.string().optional(),
	item: z.number().optional(),
	wordsBeforeCapitals: z.string().optional(),
	outlineEntry: z.unknown().optional(),
});

type WithCustomData = { customData?: Record<string, unknown> };

export function readOutlinePart(element: WithCustomData): OutlinePart | null {
	const result = outlinePartSchema.safeParse(element.customData?.[OUTLINE_PART_KEY]);
	return result.success ? result.data : null;
}

export function withOutlinePart(
	element: WithCustomData,
	part: OutlinePart,
): Record<string, unknown> {
	return { ...element.customData, [OUTLINE_PART_KEY]: part };
}
