/** One way to copy an icon, shown as a button in its sheet and in its right-click menu. */
export type CopyFormat = {
	/** Short button label, such as "SVG". */
	label: string;
	/** The right-click menu's wording, such as "Copy SVG". */
	menuLabel: string;
	/** Builds the text only when it is copied. */
	getText: () => string | Promise<string>;
};
