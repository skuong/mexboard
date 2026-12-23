const VIDEO_ID = /^[\w-]{6,}$/;
const VIDEO_PATH_PREFIXES = ['shorts', 'embed', 'live', 'v'];

/** The video id in a YouTube link, read from the address alone. */
export function youtubeVideoIdOf(url: URL): string | null {
	const host = url.hostname.replace(/^(www|m|music)\./, '');
	const [first, second] = url.pathname.split('/').filter(Boolean);
	let id: string | null | undefined = null;
	if (host === 'youtu.be') id = first;
	if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
		id =
			first === 'watch'
				? url.searchParams.get('v')
				: VIDEO_PATH_PREFIXES.includes(first ?? '')
					? second
					: null;
	}
	return id && VIDEO_ID.test(id) ? id : null;
}
