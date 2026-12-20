import { z } from 'zod';
import type { SlideLayout } from '@/bindings';

/** Key under an element's `customData` that marks what an outline made. */
export const OUTLINE_PART_KEY = 'mexboardOutline';

export const PART_ROLES = ['slide', 'title', 'subtitle', 'bullet', 'diagram'] as const;
export type PartRole = (typeof PART_ROLES)[number];

/**
 * What an outline made. The frame carries `slide`, with the layout, the
 * diagram's source and a fingerprint of its outline, so an unchanged outline
 * changes nothing. Text and diagram elements carry their own role.
 */
export type OutlinePart = {
	slideKey: string;
	role: PartRole;
	layout?: SlideLayout;
	diagram?: string;
	fingerprint?: string;
};

const outlinePartSchema = z.object({
	slideKey: z.string().min(1),
	role: z.enum(PART_ROLES),
	layout: z.enum(['title', 'section', 'bullets', 'diagram']).optional(),
	diagram: z.string().optional(),
	fingerprint: z.string().optional(),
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
