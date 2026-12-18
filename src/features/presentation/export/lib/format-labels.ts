import { Code, FileText, Film, Image, type LucideIcon, Presentation } from 'lucide-react';
import type { ExportBackground, ExportFormat, PageMode } from '../model/export-options';

type FormatLabel = { title: string; description: string; icon: LucideIcon };

/** How each format is named and described in the Export dialog, in its list order. */
export const FORMAT_LABELS: Record<ExportFormat, FormatLabel> = {
	pdf: {
		title: 'PDF',
		description: 'Slides as pages. Good for sharing and printing.',
		icon: FileText,
	},
	images: { title: 'Images', description: 'A PNG for each slide or each click.', icon: Image },
	webPage: {
		title: 'Web page',
		description: 'One HTML file that plays the deck in any browser, offline.',
		icon: Code,
	},
	powerPoint: {
		title: 'PowerPoint',
		description: 'Slides as pictures, with your notes.',
		icon: Presentation,
	},
	video: { title: 'Video', description: 'MP4 with every animation. Coming later.', icon: Film },
};

export const PAGE_MODE_LABELS: Record<PageMode, string> = {
	slide: 'One per slide',
	click: 'One per click',
};

export const BACKGROUND_LABELS: Record<ExportBackground, string> = {
	asShown: 'As shown',
	white: 'White',
	none: 'None',
};
