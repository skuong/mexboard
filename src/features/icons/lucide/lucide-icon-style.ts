/** The size and stroke width used when a Lucide icon is pasted or copied. */
export type LucideIconStyle = {
	size: number;
	strokeWidth: number;
};

/** Lucide's own defaults. */
export const DEFAULT_LUCIDE_ICON_STYLE: LucideIconStyle = { size: 24, strokeWidth: 2 };

export const LUCIDE_SIZE_OPTIONS = [16, 20, 24, 32, 48] as const;
export const LUCIDE_STROKE_WIDTH_OPTIONS = [1, 1.5, 2, 2.5, 3] as const;
