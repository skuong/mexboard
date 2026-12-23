import { TabsContent } from '@/components/ui/tabs';
import { EmojiTabPicker } from '@/features/emoji/components/emoji-tab-picker';

export function EmojiTabsContent() {
	return (
		<TabsContent value="emoji" className="flex min-h-0 flex-col overflow-hidden data-hidden:hidden">
			<EmojiTabPicker />
		</TabsContent>
	);
}
