/// <reference types="vite/client" />

/** A script bundled into one string by the bundled-script Vite plugin. */
declare module '*?bundled-script' {
	const code: string;
	export default code;
}
