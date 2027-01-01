import { z } from 'zod';

export type PresentationStateMessage = {
	kind: 'presentation-state';
	sessionId: string;
	title: string;
	slideIndex: number;
	slideCount: number;
	clickIndex: number;
	clickCount: number;
	nextLabel: string | null;
	notes: string;
	timer: { elapsedMs: number; paused: boolean };
	slideImage: string | null;
};

export type PresentationEndedMessage = { kind: 'presentation-ended'; sessionId: string };

export type PresentationHelloMessage = { kind: 'presentation-hello' };

const sessionId = z.string().min(1).max(64);

export const phoneMessageSchema = z.discriminatedUnion('kind', [
	z.object({ kind: z.literal('presentation-hello') }),
	z.object({
		kind: z.literal('presentation-command'),
		sessionId,
		command: z.enum(['next', 'previous']),
	}),
	z.object({
		kind: z.literal('presentation-laser'),
		sessionId,
		point: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).nullable(),
	}),
]);

export type PhoneMessage = z.infer<typeof phoneMessageSchema>;

export type DesktopMessage = PresentationStateMessage | PresentationEndedMessage;
