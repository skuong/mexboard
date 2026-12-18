import { Sidebar } from '@excalidraw/excalidraw';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
	type PresentationTab,
	usePresentationEditorStore,
} from '../../stores/presentation-editor-store';
import { PRESENTATION_SIDEBAR_NAME } from '../lib/sidebar-name';
import { AnimateTab } from './animate-tab';
import { BuildBadges } from './build-badges';
import { NotesTab } from './notes-tab';
import { SlidesTab } from './slides-tab';

const TAB_LABELS: Record<PresentationTab, string> = {
	slides: 'Slides',
	animate: 'Animate',
	notes: 'Notes',
};

/** The docked panel for building a presentation from the drawing's frames. */
export function PresentationSidebar() {
	const activeTab = usePresentationEditorStore((state) => state.activeTab);
	const setActiveTab = usePresentationEditorStore((state) => state.setActiveTab);

	return (
		<Sidebar name={PRESENTATION_SIDEBAR_NAME} docked>
			<Sidebar.Header>
				<span className="text-sm font-semibold">Presentation</span>
			</Sidebar.Header>
			<Tabs
				value={activeTab}
				onValueChange={(tab) => setActiveTab(tab as PresentationTab)}
				className="min-h-0 flex-1 px-3 pb-3 text-foreground"
			>
				<TabsList className="w-full">
					{(Object.keys(TAB_LABELS) as PresentationTab[]).map((tab) => (
						<TabsTrigger key={tab} value={tab} className="flex-1">
							{TAB_LABELS[tab]}
						</TabsTrigger>
					))}
				</TabsList>
				<div className="min-h-0 flex-1 overflow-y-auto pt-2">
					<TabsContent value="slides">
						<SlidesTab />
					</TabsContent>
					<TabsContent value="animate">
						<AnimateTab />
					</TabsContent>
					<TabsContent value="notes">
						<NotesTab />
					</TabsContent>
				</div>
			</Tabs>
			<BuildBadges />
		</Sidebar>
	);
}
