const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ParsedEmails = { emails: string[]; invalid: string[] };

export function parseEmails(input: string): ParsedEmails {
	const parts = input
		.split(/[\s,;]+/)
		.map((part) => part.trim().toLowerCase())
		.filter(Boolean);
	const unique = [...new Set(parts)];
	return {
		emails: unique.filter((part) => EMAIL_PATTERN.test(part)),
		invalid: unique.filter((part) => !EMAIL_PATTERN.test(part)),
	};
}
