import { TabsContent } from '@/components/ui/tabs';
import { GifTab } from '@/features/klipy/components/gif-tab';

export function GifTabsContent() {
	return (
		<TabsContent value="gif" className="flex min-h-0 flex-col overflow-hidden data-hidden:hidden">
			<GifTab />
		</TabsContent>
	);
}
