import type { IconColor } from '@/bindings';
import { readLibraryEntries } from '@/features/drawing-library/lib/read-library-entries';
import { DrawingJobFailure } from '../job-failure';
import { ICON_COLORS } from './icon-colors';
import { parseIconName } from './icon-name';
import { librarySlideIcon } from './library-slide-icon';
import { loadLogoSlideIcon } from './logo-slide-icon';
import { loadLucideSlideIcon } from './lucide-slide-icon';
import type { IconProblem, SlideIcon } from './slide-icon';

export type SlideIcons = ReadonlyMap<string, SlideIcon>;

/** Loads every icon an outline names, or fails with all the names that don't work. */
export async function loadSlideIcons(
	names: Iterable<string>,
	color: IconColor,
): Promise<SlideIcons> {
	const loaded = await Promise.all(
		Array.from(new Set(names), async (name) => ({ name, icon: await loadIcon(name, color) })),
	);
	const problems = loaded.flatMap(({ icon }) => ('problem' in icon ? icon : []));
	if (problems.length > 0) throw iconsNotFound(problems);
	return new Map(loaded.flatMap(({ name, icon }) => ('drawIn' in icon ? [[name, icon]] : [])));
}

async function loadIcon(text: string, color: IconColor): Promise<SlideIcon | IconProblem> {
	const icon = parseIconName(text);
	switch (icon?.source) {
		case 'lucide':
			return loadLucideSlideIcon(icon.name, ICON_COLORS[color]);
		case 'thesvg':
			return loadLogoSlideIcon(icon.name);
		case 'library':
			return librarySlideIcon(icon.name, await readLibraryEntries());
		default:
			return {
				problem: `"${text}" isn't an icon name.`,
				hint: 'Names look like "lucide:zap", "thesvg:github" or "library:Cat".',
			};
	}
}

function iconsNotFound(problems: IconProblem[]): DrawingJobFailure {
	const hints = problems.flatMap(({ hint }) => hint ?? []);
	return new DrawingJobFailure(
		'iconNotFound',
		problems.map(({ problem }) => problem).join(' '),
		[...new Set(hints), 'Find names with `mxb icon find` or find_icons.'].join(' '),
	);
}
