/** The same rules the server applies, checked here so people see problems as they type. */
const HANDLE_PATTERN = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){2,29}$/;
const RESERVED_HANDLES = new Set([
	'admin',
	'mexboard',
	'support',
	'slides',
	'library',
	'help',
	'staff',
]);

export const MAX_TITLE_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_TAGS = 5;

/** Why the handle can't be used, or null when it can. */
export function handleProblem(handle: string): string | null {
	if (RESERVED_HANDLES.has(handle)) return 'That name is kept for Mexboard itself.';
	if (!HANDLE_PATTERN.test(handle)) {
		return 'Use 3 to 30 lower case letters, digits and single hyphens.';
	}
	return null;
}

/** The tag as the library stores it, or null when it can't be one. */
export function normalizeTag(text: string): string | null {
	const tag = text.trim().toLowerCase().replace(/^#/, '');
	return /^[\p{L}\p{M}\p{N}-]{1,24}$/u.test(tag) ? tag : null;
}
