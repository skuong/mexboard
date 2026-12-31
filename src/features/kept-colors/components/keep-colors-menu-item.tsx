import { MainMenu } from '@excalidraw/excalidraw';
import { Check, Palette } from 'lucide-react';
import { useKeptColorsStore } from '../stores/kept-colors-store';

export function KeepColorsMenuItem() {
	const keepsColors = useKeptColorsStore((state) => state.keepsColors);
	const setKeepsColors = useKeptColorsStore((state) => state.setKeepsColors);

	return (
		<MainMenu.Item
			icon={<Palette className="size-4" />}
			aria-pressed={keepsColors}
			onSelect={() => setKeepsColors(!keepsColors)}
		>
			<span className="flex items-center gap-2">
				Keep colors in dark theme
				{keepsColors && <Check className="size-4" />}
			</span>
		</MainMenu.Item>
	);
}
