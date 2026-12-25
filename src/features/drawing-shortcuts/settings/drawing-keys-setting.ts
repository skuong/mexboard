import { z } from 'zod';
import type { StoredSetting } from '@/features/preferences/lib/stored-setting';
import { isCommandId } from '../commands';
import type { DrawingKeys, KeyChanges } from '../keys/drawing-keys';

export type DrawingKeysSetting = DrawingKeys & {
	/** Whether a tool goes back once the key held for it is let go. */
	borrowsHeldTools: boolean;
	showsKeyMap: boolean;
};

/** Leaves out commands this version doesn't have, such as one from a newer Mexboard. */
const keyChanges = z
	.record(z.string(), z.string().nullable())
	.transform(
		(changes): KeyChanges =>
			Object.fromEntries(Object.entries(changes).filter(([id]) => isCommandId(id))),
	);

const savedDrawingKeys = z.object({
	preset: z.enum(['standard', 'leftHand']),
	changes: z.object({ standard: keyChanges, leftHand: keyChanges }),
	borrowsHeldTools: z.boolean(),
	showsKeyMap: z.boolean(),
});

/** The keys for drawing and presenting, one setting so that every window reads them together. */
export const drawingKeysSetting: StoredSetting<DrawingKeysSetting> = {
	fileKey: 'drawingKeys',
	defaultValue: {
		preset: 'standard',
		changes: { standard: {}, leftHand: {} },
		borrowsHeldTools: true,
		showsKeyMap: false,
	},
	parse: (saved) => savedDrawingKeys.safeParse(saved).data,
};
