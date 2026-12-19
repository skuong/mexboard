export const EXPORT_FORMATS = ['pdf', 'images', 'webPage', 'powerPoint', 'video'] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

/** One page for each slide as it ends, or one for every click. */
export const PAGE_MODES = ['slide', 'click'] as const;
export type PageMode = (typeof PAGE_MODES)[number];

/** The drawing's own background, plain white, or none (transparent pictures). */
export const EXPORT_BACKGROUNDS = ['asShown', 'white', 'none'] as const;
export type ExportBackground = (typeof EXPORT_BACKGROUNDS)[number];

export type ExportOptions = {
	format: ExportFormat;
	pageMode: PageMode;
	includeNotes: boolean;
	background: ExportBackground;
};

export const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
	format: 'pdf',
	pageMode: 'slide',
	includeNotes: false,
	background: 'asShown',
};

/** Which options a format uses. A format without pages plays the deck instead. */
export type FormatCapabilities = {
	available: boolean;
	hasPages: boolean;
	hasNotes: boolean;
	backgrounds: readonly ExportBackground[];
};

export const FORMAT_CAPABILITIES: Record<ExportFormat, FormatCapabilities> = {
	pdf: { available: true, hasPages: true, hasNotes: true, backgrounds: ['asShown', 'white'] },
	images: { available: true, hasPages: true, hasNotes: false, backgrounds: EXPORT_BACKGROUNDS },
	webPage: { available: true, hasPages: false, hasNotes: false, backgrounds: [] },
	powerPoint: {
		available: true,
		hasPages: true,
		hasNotes: true,
		backgrounds: ['asShown', 'white'],
	},
	video: { available: false, hasPages: false, hasNotes: false, backgrounds: [] },
};

/** The options as a format uses them; a background the format can't use falls back to its first. */
export function optionsForFormat(options: ExportOptions): ExportOptions {
	const { backgrounds } = FORMAT_CAPABILITIES[options.format];
	const background = backgrounds.includes(options.background)
		? options.background
		: (backgrounds[0] ?? 'asShown');
	return { ...options, background };
}
