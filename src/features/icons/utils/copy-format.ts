export type CopyFormat = {
	label: string;
	/** The right-click menu's wording, such as "Copy SVG". */
	menuLabel: string;
	/** Builds the text only when it is copied. */
	getText: () => string | Promise<string>;
};
