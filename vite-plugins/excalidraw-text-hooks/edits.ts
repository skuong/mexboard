type Edit = { find: string; replaceWith: string };

/** Excalidraw's file, by the end of its path, and what changes in it. */
export type EditedFile = { path: string; edits: Edit[]; append: string };

const DIST = '@excalidraw/excalidraw/dist';

/** The hooks `src/features/installed-fonts` and `src/features/khmer-text` fill in. */
const declareHooks = (fontsClass: string) => `
export const textHooks = { splitWords: null, splitLetters: null, FontMenu: null };
export { ${fontsClass} as FontRegistry };
`;
const passOnHooks = (chunk: string) => `
export { textHooks, FontRegistry } from "./${chunk}";
import { textHooks as mexboardTextHooks } from "./${chunk}";
`;

/** Excalidraw 0.18.1 ships a readable development build and a minified production one. */
export const EDITED_FILES: EditedFile[] = [
	{
		path: `${DIST}/dev/chunk-4FTI6OG3.js`,
		edits: [
			{
				find: 'line2.normalize("NFC").split(breakLineRegex).filter(Boolean)',
				replaceWith:
					'line2.normalize("NFC").split(breakLineRegex).filter(Boolean).flatMap((token) => textHooks.splitWords?.(token) ?? token)',
			},
			{
				find: 'const chars = Array.from(word);',
				replaceWith: 'const chars = textHooks.splitLetters?.(word) ?? Array.from(word);',
			},
			{
				find: 'const _charWidth = charWidth.calculate(char, font);',
				replaceWith:
					'const _charWidth = char.length > 1 ? getLineWidth(char, font) : charWidth.calculate(char, font);',
			},
		],
		append: declareHooks('Fonts'),
	},
	{
		path: `${DIST}/prod/chunk-K2UTITRG.js`,
		edits: [
			{
				find: 'e.normalize("NFC").split(t).filter(Boolean)',
				replaceWith:
					'e.normalize("NFC").split(t).filter(Boolean).flatMap(n=>textHooks.splitWords?.(n)??n)',
			},
			{
				find: 'o=Array.from(e),i="",a=0;for(let s of o){let d=$n.calculate(s,t)',
				replaceWith:
					'o=textHooks.splitLetters?.(e)??Array.from(e),i="",a=0;for(let s of o){let d=s.length>1?En(s,t):$n.calculate(s,t)',
			},
		],
		append: declareHooks('Nn'),
	},
	{
		path: `${DIST}/dev/index.js`,
		edits: [
			{
				find: 'isOpened && /* @__PURE__ */ jsx32(\n          FontPickerList,\n          {',
				replaceWith:
					'(isOpened || mexboardTextHooks.FontMenu) && /* @__PURE__ */ jsx32(\n          mexboardTextHooks.FontMenu ?? FontPickerList,\n          {\n            isOpened,',
			},
		],
		append: passOnHooks('chunk-4FTI6OG3.js'),
	},
	{
		path: `${DIST}/prod/index.js`,
		edits: [
			{
				find: 'e&&mc(Ry,{',
				replaceWith:
					'(e||mexboardTextHooks.FontMenu)&&mc(mexboardTextHooks.FontMenu??Ry,{isOpened:e,',
			},
		],
		append: passOnHooks('chunk-K2UTITRG.js'),
	},
];
