import {
	hasSignInPathWord,
	isSecretName,
	isSecretValue,
} from '@/features/clip-preview/utils/secret-looking';
import { youtubeVideoIdOf } from '@/features/clip-preview/utils/youtube-video-id';

export type LinkValue = { name: string; value: string; isSecret: boolean };

export type LinkAnalysis = {
	site: string;
	isSecure: boolean;
	/** The path, with parts that look like secrets left out. */
	path: string;
	/** Query and fragment values, each marked when it looks like a secret. */
	values: LinkValue[];
	hiddenCount: number;
	/** A secret in a link to a sign-in, reset or invite page, or a password in the address. */
	looksLikeSignIn: boolean;
	youtubeVideoId: string | null;
};

const HIDDEN_PATH_PART = '•••';

/** What the link says about itself, read on the device without visiting it. */
export function analyzeLink(text: string): LinkAnalysis | null {
	let url: URL;
	try {
		url = new URL(text.trim());
	} catch {
		return null;
	}
	const pathParts = url.pathname.split('/');
	const shownPath = pathParts
		.map((part) => (isSecretValue(part) ? HIDDEN_PATH_PART : part))
		.join('/');
	const hasSecretInPath = shownPath !== url.pathname;
	const values = [...url.searchParams, ...new URLSearchParams(url.hash.slice(1))].map(
		([name, value]) => ({ name, value, isSecret: isSecretName(name) || isSecretValue(value) }),
	);
	const hasCredentials = url.username !== '' || url.password !== '';
	const hasSecret = hasSecretInPath || values.some((value) => value.isSecret);

	return {
		site: url.hostname,
		isSecure: url.protocol === 'https:',
		path: shownPath,
		values,
		hiddenCount: values.filter((value) => value.isSecret).length + (hasSecretInPath ? 1 : 0),
		looksLikeSignIn: hasCredentials || (hasSecret && hasSignInPathWord(url.pathname)),
		youtubeVideoId: youtubeVideoIdOf(url),
	};
}
