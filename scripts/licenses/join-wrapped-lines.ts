const SHORTEST_WRAPPED_LINE = 50;
const STARTS_ITS_OWN_LINE =
	/^(?:(?:[-*•]|\(?(?:\d{1,2}|[a-z])[.)])\s|Copyright (?:\(c\)|\d)|[-=*_]{3,}$)/i;
const ENDS_ITS_LINE = /(?:rights reserved\.|[-=*_]{3,})$/i;

function isWrappedAfter(line: string, nextLine: string) {
	if (line.length < SHORTEST_WRAPPED_LINE || nextLine === '') return false;
	return !STARTS_ITS_OWN_LINE.test(nextLine) && !ENDS_ITS_LINE.test(line);
}

export function joinWrappedLines(text: string) {
	const lines = text.split(/\r?\n/).map((line) => line.trim());
	const joined = lines.reduce((result, line, index) => {
		if (index === 0) return line;
		return result + (isWrappedAfter(lines[index - 1], line) ? ' ' : '\n') + line;
	}, '');
	return joined.replace(/\n{3,}/g, '\n\n').trim();
}
