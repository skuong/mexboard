export type CopyFormat = {
	label: string;
	menuLabel: string;
	getText: () => string | Promise<string>;
};
