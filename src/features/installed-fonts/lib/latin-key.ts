import { ZERO_WIDTH_SPACE } from '@/features/clipboard/utils/normalize-search-query';
import { hasKhmer } from '@/features/khmer-text/line-breaks';

type TypedKey = Pick<KeyboardEvent, 'key' | 'code'>;

export function latinCharacterFor({ key, code }: TypedKey): string | null {
	if (key === ZERO_WIDTH_SPACE) return ' ';
	if (!hasKhmer(key)) return null;
	const [, character] = /^(?:Key|Digit)(\w)$/.exec(code) ?? [];
	return character?.toLowerCase() ?? null;
}
