import { useQueryClient } from '@tanstack/react-query';
import { load } from '@tauri-apps/plugin-store';
import { ImagePlay, LineSquiggle, Shapes, Smile, SquarePercent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import type { Tab } from '@/features/tab/hooks/use-tabs';

const DRAWING_TAB: Tab = { icon: 'draw', label: 'Drawing', value: 'draw' };
const EMOJI_TAB: Tab = { icon: 'emoji', label: 'Emoji', value: 'emoji' };
const ICONS_TAB: Tab = { icon: 'icons', label: 'Icons', value: 'icons' };
const GIF_TAB: Tab = { icon: 'gif', label: 'GIF', value: 'gif' };

export function AddOnTabsContent() {
	const queryClient = useQueryClient();

	/** Adds the tab to the tab bar, unless it is already there. */
	const addTab = async (newTab: Tab) => {
		const settingsStore = await load(import.meta.env.VITE_SETTINGS_FILE_NAME);

		const tabs = await settingsStore.get<Tab[]>('tabs');
		const tabAlreadyExists = tabs?.some((tab) => tab.value === newTab.value);
		if (tabAlreadyExists) return;

		await settingsStore.set('tabs', [...(tabs ?? []), newTab] satisfies Tab[]);
		await settingsStore.save();

		await queryClient.invalidateQueries({
			queryKey: [QUERY_KEY.TABS],
		});
	};

	return (
		<TabsContent
			value="add-more-tab"
			className="flex flex-col overflow-hidden min-h-0 data-hidden:hidden"
		>
			<ul className="px-4 py-2 space-y-2">
				<li className="w-full">
					<Button
						variant="ghost"
						onClick={async () => {
							await addTab(DRAWING_TAB);
						}}
						className="cursor-pointer px-4 py-8 flex gap-2 w-full justify-start ring ring-accent"
					>
						<LineSquiggle className="size-6" />

						<div className="flex flex-col items-start">
							<div>Draw</div>
							<div className="text-sm text-muted-foreground">Create a new Excalidraw</div>
						</div>
					</Button>
				</li>

				<li className="w-full ">
					<Button
						variant="ghost"
						className="cursor-pointer px-4 py-8 flex gap-2 w-full justify-start ring ring-accent"
					>
						<SquarePercent className="size-6" />

						<div className="flex flex-col items-start">
							<div>Symbols</div>
							<div className="text-sm text-muted-foreground">Symbols picker</div>
						</div>
					</Button>
				</li>

				<li className="w-full">
					<Button
						variant="ghost"
						onClick={async () => {
							await addTab(EMOJI_TAB);
						}}
						className="cursor-pointer px-4 py-8 flex gap-2 w-full justify-start ring ring-accent"
					>
						<Smile className="size-6" />

						<div className="flex flex-col items-start">
							<div>Emoji</div>
							<div className="text-sm text-muted-foreground">Symbols emojis</div>
						</div>
					</Button>
				</li>

				<li className="w-full">
					<Button
						variant="ghost"
						onClick={async () => {
							await addTab(ICONS_TAB);
						}}
						className="cursor-pointer px-4 py-8 flex gap-2 w-full justify-start ring ring-accent"
					>
						<Shapes className="size-6" />

						<div className="flex flex-col items-start">
							<div>Icons</div>
							<div className="text-sm text-muted-foreground">
								SVG icons and brand logos for design and code
							</div>
						</div>
					</Button>
				</li>

				<li className="w-full">
					<Button
						variant="ghost"
						onClick={async () => {
							await addTab(GIF_TAB);
						}}
						className="cursor-pointer px-4 py-8 flex gap-2 w-full justify-start ring ring-accent"
					>
						<ImagePlay className="size-6" />

						<div className="flex flex-col items-start">
							<div>GIF</div>
							<div className="text-sm text-muted-foreground">GIFs from KLIPY</div>
						</div>
					</Button>
				</li>
			</ul>
		</TabsContent>
	);
}
