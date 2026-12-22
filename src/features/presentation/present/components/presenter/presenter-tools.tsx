import {
	Eraser,
	LayoutGrid,
	type LucideIcon,
	Moon,
	PenLine,
	Pointer,
	Search,
	X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePresentationSessionStore } from '../../../stores/presentation-session-store';
import { presentationActions } from '../../lib/presentation-actions';
import { type PresenterTool, usePresenterToolStore } from '../../stores/presenter-tool-store';

type ToolButtonProps = {
	icon: LucideIcon;
	label: string;
	shortcut: string;
	on: boolean;
	onPress: () => void;
};

function ToolButton({ icon: Icon, label, shortcut, on, onPress }: ToolButtonProps) {
	return (
		<Button
			variant="ghost"
			size="sm"
			aria-pressed={on}
			title={`${label} (${shortcut})`}
			onClick={onPress}
			className={cn('rounded-full', on && 'bg-primary text-primary-foreground hover:bg-primary/90')}
		>
			<Icon data-icon="inline-start" />
			{label}
		</Button>
	);
}

/** One pill for what the pointer does on the slide, then clear, all slides, black screen and end. */
export function PresenterTools({ onShowAllSlides }: { onShowAllSlides: () => void }) {
	const { laserOn, blackout, ink } = usePresentationSessionStore((state) => state.shared);
	const tool = usePresenterToolStore((state) => state.tool);
	const pickTool = (next: PresenterTool) => {
		const turningOn = tool !== next;
		usePresenterToolStore.getState().setTool(turningOn ? next : null);
		if (turningOn) presentationActions.setLaserOn(false);
	};
	const toggleLaser = () => {
		usePresenterToolStore.getState().setTool(null);
		presentationActions.toggleLaser();
	};

	return (
		<div className="flex items-center gap-2">
			<div className="flex items-center gap-0.5 rounded-full border p-0.5">
				<ToolButton icon={Pointer} label="Laser" shortcut="L" on={laserOn} onPress={toggleLaser} />
				<ToolButton
					icon={PenLine}
					label="Pen"
					shortcut="D"
					on={tool === 'pen'}
					onPress={() => pickTool('pen')}
				/>
				<ToolButton
					icon={Search}
					label="Zoom"
					shortcut="Z"
					on={tool === 'zoom'}
					onPress={() => pickTool('zoom')}
				/>
			</div>
			{ink.length > 0 && (
				<Button
					variant="outline"
					size="sm"
					title="Clear the drawing (E)"
					onClick={() => presentationActions.setInk([])}
				>
					<Eraser data-icon="inline-start" />
					Clear
				</Button>
			)}
			<Button variant="outline" size="sm" title="All slides (G)" onClick={onShowAllSlides}>
				<LayoutGrid data-icon="inline-start" />
				All slides
			</Button>
			<Button
				variant="outline"
				size="sm"
				aria-pressed={blackout}
				title="Black screen (B)"
				onClick={presentationActions.toggleBlackout}
				className={cn(blackout && 'bg-muted')}
			>
				<Moon data-icon="inline-start" />
				Black
			</Button>
			<Button size="sm" onClick={() => void presentationActions.end()}>
				<X data-icon="inline-start" />
				End
			</Button>
		</div>
	);
}
