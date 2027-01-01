import { z } from 'zod';
import type { StoredSetting } from '@/features/preferences/lib/stored-setting';
import { isCommandId } from '../commands';
import type { DrawingKeys, KeyChanges } from '../keys/drawing-keys';

export type DrawingKeysSetting = DrawingKeys & {
	borrowsHeldTools: boolean;
	showsKeyMap: boolean;
};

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
