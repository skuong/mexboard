import {
	Apple,
	Clock,
	Flag,
	Hand,
	Heart,
	Lamp,
	type LucideIcon,
	PawPrint,
	Plane,
	Shapes,
	Smile,
	Volleyball,
} from 'lucide-react';
import { RECENTLY_USED_CATEGORY_INDEX } from '@/features/emoji/lib/with-recently-used';

/** Icons for Emojibase's groups, by the group's number. */
const ICON_BY_CATEGORY_INDEX: Record<number, LucideIcon> = {
	[RECENTLY_USED_CATEGORY_INDEX]: Clock,
	0: Smile,
	1: Hand,
	3: PawPrint,
	4: Apple,
	5: Plane,
	6: Volleyball,
	7: Lamp,
	8: Heart,
	9: Flag,
};

export const emojiCategoryIcon = (categoryIndex: number): LucideIcon =>
	ICON_BY_CATEGORY_INDEX[categoryIndex] ?? Shapes;
