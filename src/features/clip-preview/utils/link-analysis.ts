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
	path: string;
	values: LinkValue[];
	hiddenCount: number;
	looksLikeSignIn: boolean;
	youtubeVideoId: string | null;
};

const HIDDEN_PATH_PART = '•••';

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

export function mayLoadPreviewWithoutAsking(
	link: LinkAnalysis,
	alwaysLoadSites: string[],
): boolean {
	return alwaysLoadSites.includes(link.site) && !link.looksLikeSignIn && link.isSecure;
}
