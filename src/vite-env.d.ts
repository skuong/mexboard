/// <reference types="vite/client" />

/** A script bundled into one string by the bundled-script Vite plugin. */
declare module '*?bundled-script' {
	const code: string;
	export default code;
}

/** Where the emojibase-data Vite plugin serves the shipped Emojibase emoji list. */
declare module 'virtual:emojibase-url' {
	export const EMOJIBASE_URL: string;
}
