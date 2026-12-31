import { z } from 'zod';

/** Mexboard's own settings of a drawing, beside the parts Excalidraw keeps in the file. */
export type DrawingSettings = { keepsColors: boolean };

const drawingFileSchema = z.object({
	mexboard: z.object({ keepsColors: z.boolean() }),
});

const DEFAULT_SETTINGS: DrawingSettings = { keepsColors: false };

export function drawingSettingsOf(drawingFile: unknown): DrawingSettings {
	return drawingFileSchema.safeParse(drawingFile).data?.mexboard ?? DEFAULT_SETTINGS;
}

/** Adds the settings to a drawing's JSON without parsing it again, as big drawings save often. */
export function withDrawingSettings(drawingJson: string, settings: DrawingSettings): string {
	if (!settings.keepsColors) return drawingJson;
	return `{"mexboard":${JSON.stringify(settings)},${drawingJson.slice(1)}`;
}
