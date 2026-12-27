import { z } from 'zod';

/**
 * Messages between a presenting desktop and the phone remote, sent as relay
 * messages through the sync server, sealed so it can't read them. Must match
 * the phone app's remote-messages.ts.
 */

/** What the phone shows: where the deck is, the notes and the timer. Sent whenever one of them changes. */
export type PresentationStateMessage = {
	kind: 'presentation-state';
	/** Changes with every presentation, so the phone's commands reach only this one. */
	sessionId: string;
	title: string;
	slideIndex: number;
	slideCount: number;
	clickIndex: number;
	/** The clicks after the slide first appears; 0 for a slide without any. */
	clickCount: number;
	/** What the next click or slide brings, or null at the end. */
	nextLabel: string | null;
	notes: string;
	timer: { elapsedMs: number; paused: boolean };
	/** A small PNG of the slide as it shows now, as a data URL, or null. */
	slideImage: string | null;
};

export type PresentationEndedMessage = { kind: 'presentation-ended'; sessionId: string };

/** A phone that just connected asks whether anyone is presenting. */
export type PresentationHelloMessage = { kind: 'presentation-hello' };

const sessionId = z.string().min(1).max(64);

/** What a phone may ask of the presenting desktop. */
export const phoneMessageSchema = z.discriminatedUnion('kind', [
	z.object({ kind: z.literal('presentation-hello') }),
	z.object({
		kind: z.literal('presentation-command'),
		sessionId,
		command: z.enum(['next', 'previous']),
	}),
	/** Where the phone's finger is on the slide, from 0 to 1 each way; null when lifted. */
	z.object({
		kind: z.literal('presentation-laser'),
		sessionId,
		point: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).nullable(),
	}),
]);

export type PhoneMessage = z.infer<typeof phoneMessageSchema>;

export type DesktopMessage = PresentationStateMessage | PresentationEndedMessage;
