import { z } from 'zod';

export type DrawingSettings = { keepsColors: boolean };

const drawingFileSchema = z.object({
	mexboard: z.object({ keepsColors: z.boolean() }),
});

const DEFAULT_SETTINGS: DrawingSettings = { keepsColors: false };

export function drawingSettingsOf(drawingFile: unknown): DrawingSettings {
	return drawingFileSchema.safeParse(drawingFile).data?.mexboard ?? DEFAULT_SETTINGS;
}

export function withDrawingSettings(drawingJson: string, settings: DrawingSettings): string {
	if (!settings.keepsColors) return drawingJson;
	const jsonAfterOpeningBrace = drawingJson.slice(1);
	return `{"mexboard":${JSON.stringify(settings)},${jsonAfterOpeningBrace}`;
}
