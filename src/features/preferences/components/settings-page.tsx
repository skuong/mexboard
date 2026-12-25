import { Link } from '@tanstack/react-router';
import { ChevronLeft } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AboutSettings } from '@/features/preferences/components/about-settings';
import { GeneralSettings } from '@/features/preferences/components/general-settings';
import { ShortcutsSettings } from '@/features/preferences/components/shortcuts-settings';
import { useCloseSettingsOnEscape } from '@/features/preferences/hooks/use-close-settings-on-escape';
import {
	type SettingsSection,
	useSettingsViewStore,
} from '@/features/preferences/stores/settings-view-store';
import { CloudSettings } from '@/features/sync/components/cloud-settings';
import { cn } from '@/lib/utils';

const SECTIONS: { value: SettingsSection; label: string }[] = [
	{ value: 'general', label: 'General' },
	{ value: 'cloud', label: 'Cloud' },
	{ value: 'shortcuts', label: 'Shortcuts' },
	{ value: 'about', label: 'About' },
];

const SECTION_CONTENT_CLASS_NAME = 'flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 pb-4';

/** Settings fills the window and covers the tabs until the user goes back or presses Escape. */
export function SettingsPage() {
	const section = useSettingsViewStore((state) => state.section);
	const openSection = useSettingsViewStore((state) => state.openSection);
	const shortcutsPage = useSettingsViewStore((state) => state.shortcutsPage);
	useCloseSettingsOnEscape();

	return (
		<div className="fixed inset-0 z-40 flex flex-col bg-background text-foreground">
			<header data-tauri-drag-region className="flex items-center gap-1 px-2 pt-3 pb-2 select-none">
				<Link
					to="/"
					aria-label="Back"
					className={cn(
						buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
						'text-muted-foreground',
					)}
				>
					<ChevronLeft className="size-5" />
				</Link>
				<h1 className="text-base font-semibold">Settings</h1>
			</header>

			<Tabs
				value={section}
				onValueChange={(value: SettingsSection) => openSection(value)}
				className="min-h-0 flex-1 gap-4"
			>
				<TabsList className="mx-3 grid auto-cols-fr grid-flow-col p-1 group-data-horizontal/tabs:h-10 w-auto">
					{SECTIONS.map(({ value, label }) => (
						<TabsTrigger
							key={value}
							value={value}
							className="h-full cursor-pointer rounded-3xl data-active:shadow-sm"
						>
							{label}
						</TabsTrigger>
					))}
				</TabsList>

				<TabsContent value="general" className={SECTION_CONTENT_CLASS_NAME}>
					<GeneralSettings />
				</TabsContent>
				<TabsContent
					value="cloud"
					keepMounted
					className={cn(SECTION_CONTENT_CLASS_NAME, 'data-hidden:hidden')}
				>
					<CloudSettings />
				</TabsContent>
				{/* The key starts each of its pages at the top, not where the last one was scrolled to. */}
				<TabsContent key={shortcutsPage} value="shortcuts" className={SECTION_CONTENT_CLASS_NAME}>
					<ShortcutsSettings />
				</TabsContent>
				<TabsContent value="about" className={SECTION_CONTENT_CLASS_NAME}>
					<AboutSettings />
				</TabsContent>
			</Tabs>
		</div>
	);
}
