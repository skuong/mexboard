import type { SlideTheme } from '@/bindings';
import type { SlideFont } from './slide-font';

export type ThemeStyle = {
	background: string | null;
	isDark: boolean;
	ink: string;
	muted: string;
	accent: string;
	onAccent: string;
	soft: string;
	paper: string;
	deep: string;
	quiet: string;
	partColors: readonly string[];
	titleFont: SlideFont;
	bodyFont: SlideFont;
	numberFont: SlideFont;
	heading: 'top' | 'side' | 'band';
	hasCapitalTitles: boolean;
	isDrawnByHand: boolean;
	lineWidth: number;
};

export const DEFAULT_THEME: SlideTheme = 'sketch';

export const THEME_STYLES: Record<SlideTheme, ThemeStyle> = {
	sketch: {
		background: null,
		isDark: false,
		ink: '#1e1e1e',
		muted: '#5c5f66',
		accent: '#1971c2',
		onAccent: '#ffffff',
		soft: '#d6e9fa',
		paper: '#ffffff',
		deep: '#1e1e1e',
		quiet: '#c3c8ce',
		partColors: ['#343a40', '#868e96', '#c3c8ce', '#e6e9ec'],
		titleFont: 'hand',
		bodyFont: 'hand',
		numberFont: 'hand',
		heading: 'top',
		hasCapitalTitles: false,
		isDrawnByHand: true,
		lineWidth: 2,
	},
	clean: {
		background: '#fbfbf9',
		isDark: false,
		ink: '#16181d',
		muted: '#62666e',
		accent: '#c2410c',
		onAccent: '#ffffff',
		soft: '#f6e1d6',
		paper: '#ffffff',
		deep: '#16181d',
		quiet: '#c9cac6',
		partColors: ['#33363d', '#85888f', '#c9cac6', '#e7e7e3'],
		titleFont: 'sans',
		bodyFont: 'sans',
		numberFont: 'sans',
		heading: 'side',
		hasCapitalTitles: false,
		isDrawnByHand: false,
		lineWidth: 2,
	},
	night: {
		background: '#10182b',
		isDark: true,
		ink: '#f3f1ea',
		muted: '#a9b3c9',
		accent: '#ffc145',
		onAccent: '#10182b',
		soft: '#2a3a61',
		paper: '#1a2542',
		deep: '#8294c4',
		quiet: '#4a5a82',
		partColors: ['#dfe4f0', '#8fa0c9', '#4a5a82', '#2a3a61'],
		titleFont: 'sans',
		bodyFont: 'sans',
		numberFont: 'sans',
		heading: 'top',
		hasCapitalTitles: false,
		isDrawnByHand: false,
		lineWidth: 2,
	},
	poster: {
		background: '#fdf3dc',
		isDark: false,
		ink: '#1f1a17',
		muted: '#5f554c',
		accent: '#c6281a',
		onAccent: '#ffffff',
		soft: '#f7c948',
		paper: '#fffaf0',
		deep: '#1f1a17',
		quiet: '#cdbf9f',
		partColors: ['#1f1a17', '#7d6f5a', '#b5a583', '#dccfae'],
		titleFont: 'display',
		bodyFont: 'sans',
		numberFont: 'display',
		heading: 'band',
		hasCapitalTitles: true,
		isDrawnByHand: false,
		lineWidth: 4,
	},
};
