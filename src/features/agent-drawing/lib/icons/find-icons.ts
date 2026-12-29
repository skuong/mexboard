import type {
	FindIconsParams_Serialize,
	FoundIcons_Deserialize,
	LogoMatch_Deserialize,
	ThesvgIcon,
} from '@/bindings';
import type { LibraryEntry } from '@/features/drawing-library/lib/library-entries';
import { readLibraryEntries } from '@/features/drawing-library/lib/read-library-entries';
import { loadLucideIconIndex } from '@/features/icons/lucide/lucide-icon-index';
import { areRestrictedLogosShown } from '@/features/icons/stores/icon-preferences-store';
import { getThesvgLicenseKind } from '@/features/icons/thesvg/thesvg-license';
import { fetchThesvgIcons } from '@/features/icons/thesvg/use-thesvg-icons';
import { rankByWords } from '@/utils/rank-by-words';
import { rankLogos } from './find-logos';
import { formatIconName } from './icon-name';
import { withoutCousins } from './without-cousins';

const DEFAULT_LIMIT = 5;
const MOST_RESULTS = 20;

export async function findIcons({
	queries,
	limit,
}: FindIconsParams_Serialize): Promise<FoundIcons_Deserialize> {
	const count = Math.min(Math.max(limit ?? DEFAULT_LIMIT, 1), MOST_RESULTS);
	const [lucide, library, logos, showRestricted] = await Promise.all([
		loadLucideIconIndex(),
		readLibraryEntries(),
		loadLogos(),
		areRestrictedLogosShown(),
	]);
	const results = queries.map((query) => {
		const icons = rankByWords(lucide.icons, query, ({ id, tags }) => ({ name: id, tags }));
		const names = withoutCousins(icons.map(({ id }) => id));
		const matchingLogos = rankLogos(logos.catalog, query).slice(0, count);
		const isUsable = (logo: ThesvgIcon) =>
			showRestricted || getThesvgLicenseKind(logo.license) !== 'restricted';
		return {
			query,
			lucide: names.slice(0, count).map((id) => formatIconName('lucide', id)),
			logos: matchingLogos.filter(isUsable).map(describeLogo),
			hiddenLogos: matchingLogos.filter((logo) => !isUsable(logo)).map(({ title }) => title),
			libraryItems: findLibraryItems(library, query).slice(0, count),
		};
	});
	return { results, logosProblem: logos.problem };
}

async function loadLogos(): Promise<{ catalog: ThesvgIcon[]; problem: string | null }> {
	try {
		return { catalog: await fetchThesvgIcons(), problem: null };
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		return { catalog: [], problem: `No logos were searched. ${reason}` };
	}
}

function describeLogo({ slug, title, variants, license }: ThesvgIcon): LogoMatch_Deserialize {
	return {
		icon: formatIconName('thesvg', slug),
		title,
		versions: variants.filter((variant) => variant !== 'default'),
		license,
		creditRequired: getThesvgLicenseKind(license) === 'credit-required',
	};
}

function findLibraryItems(entries: readonly LibraryEntry[], query: string): string[] {
	const named = entries.filter(({ name }) => name);
	return rankByWords(named, query, ({ name }) => ({ name: name ?? '' })).map(({ key }) =>
		formatIconName('library', key),
	);
}
