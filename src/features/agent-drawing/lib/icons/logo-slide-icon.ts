import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { FileId } from '@excalidraw/excalidraw/element/types';
import type { ThesvgIcon } from '@/bindings';
import { areRestrictedLogosShown } from '@/features/icons/stores/icon-preferences-store';
import { getThesvgLicenseKind } from '@/features/icons/thesvg/thesvg-license';
import { fetchThesvgIconSvg, fetchThesvgIcons } from '@/features/icons/thesvg/use-thesvg-icons';
import { DrawingJobFailure } from '../job-failure';
import { rankLogos } from './find-logos';
import type { IconInk } from './icon-colors';
import { formatIconName } from './icon-name';
import { type LogoPicture, logoPicture } from './logo-picture';
import { centeredIn, type IconProblem, listClosest, type SlideIcon } from './slide-icon';

const DEFAULT_VERSION = 'default';

export async function loadLogoSlideIcon(
	name: string,
	{ isOnDark }: Pick<IconInk, 'isOnDark'>,
): Promise<SlideIcon | IconProblem> {
	const [slug = '', version = DEFAULT_VERSION] = name.split('/');
	const catalog = await downloaded(fetchThesvgIcons());
	const logo = catalog.find((candidate) => candidate.slug === slug);
	if (!logo) return noSuchLogo(slug, catalog);
	if (!logo.variants.includes(version)) {
		return {
			problem: `The ${logo.title} logo has no version named "${version}", only ${logo.variants.join(', ')}.`,
		};
	}
	if (getThesvgLicenseKind(logo.license) === 'restricted' && !(await areRestrictedLogosShown())) {
		return {
			problem: `The ${logo.title} logo is hidden, because its license terms are brand-only or unclear.`,
			hint: "The person can show such logos in Mexboard's Icons tab, under theSVG > Licenses.",
		};
	}
	const svg = await downloaded(fetchThesvgIconSvg(slug, version));
	return toSlideIcon(await logoPicture(svg, { isOnDark }));
}

function toSlideIcon({ dataURL, mimeType, width, height }: LogoPicture): SlideIcon {
	return {
		drawIn: (area) => {
			const id = crypto.randomUUID() as FileId;
			const place = centeredIn(area, width, height);
			const elements = convertToExcalidrawElements([
				{ type: 'image', fileId: id, status: 'saved', ...place },
			]);
			return { elements, files: { [id]: { id, mimeType, dataURL, created: Date.now() } } };
		},
	};
}

function noSuchLogo(slug: string, catalog: readonly ThesvgIcon[]): IconProblem {
	const closest = rankLogos(catalog, slug)
		.slice(0, 3)
		.map((logo) => formatIconName('thesvg', logo.slug));
	return { problem: `theSVG has no logo named "${slug}".${listClosest(closest)}` };
}

async function downloaded<T>(download: Promise<T>): Promise<T> {
	try {
		return await download;
	} catch (error) {
		throw new DrawingJobFailure(
			'downloadFailed',
			error instanceof Error ? error.message : String(error),
			'Check the internet connection and try again, or use a Lucide icon, which works offline.',
		);
	}
}
