/** Query and fragment names that usually carry a sign-in or access secret. */
const SECRET_NAMES = new Set([
	'token',
	'access_token',
	'id_token',
	'refresh_token',
	'auth',
	'authorization',
	'code',
	'key',
	'api_key',
	'apikey',
	'secret',
	'sig',
	'signature',
	'session',
	'sessionid',
	'sid',
	'password',
	'pass',
	'pwd',
	'otp',
	'state',
	'nonce',
	'ticket',
	'jwt',
	'magic',
	'hash',
	'x-amz-signature',
	'x-amz-credential',
	'x-goog-signature',
]);

/** Path words of sign-in, reset, invite and confirmation links. "sign" covers "sign-in". */
const SIGN_IN_PATH_WORDS = new Set([
	'auth',
	'login',
	'signin',
	'sign',
	'magic',
	'verify',
	'verification',
	'reset',
	'invite',
	'oauth',
	'sso',
	'callback',
	'confirm',
	'activate',
	'passwordless',
	'password',
	'token',
]);

const MIN_SECRET_LENGTH = 20;

export function isSecretName(name: string): boolean {
	const lowered = name.toLowerCase();
	return SECRET_NAMES.has(lowered) || lowered.endsWith('token');
}

/** A long run of mixed letters and digits, like a token, rather than a word or a number. */
export function isSecretValue(value: string): boolean {
	const hasLetter = /[a-z]/i.test(value);
	const hasDigit = /\d/.test(value);
	return value.length >= MIN_SECRET_LENGTH && hasLetter && hasDigit && !/\s/.test(value);
}

export function hasSignInPathWord(path: string): boolean {
	return path
		.toLowerCase()
		.split(/[/._-]+/)
		.some((word) => SIGN_IN_PATH_WORDS.has(word));
}
