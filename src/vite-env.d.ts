/// <reference types="vite/client" />

declare module '*?bundled-script' {
	const code: string;
	export default code;
}

declare module 'virtual:emojibase-url' {
	export const EMOJIBASE_URL: string;
}
