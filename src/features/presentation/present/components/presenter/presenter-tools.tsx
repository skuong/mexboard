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
import { useKeyLabels } from '@/features/drawing-shortcuts/settings/use-key-labels';
import { cn } from '@/lib/utils';
import { usePresentationSessionStore } from '../../../stores/presentation-session-store';
import { presentationActions } from '../../lib/presentation-actions';
import { presenterToolActions } from '../../lib/presenter-tool-actions';
import { usePresenterToolStore } from '../../stores/presenter-tool-store';

type ToolButtonProps = {
	icon: LucideIcon;
	label: string;
	title: string;
	on: boolean;
	onPress: () => void;
};

function ToolButton({ icon: Icon, label, title, on, onPress }: ToolButtonProps) {
	return (
		<Button
			variant="ghost"
			size="sm"
			aria-pressed={on}
			title={title}
			onClick={onPress}
			className={cn('rounded-full', on && 'bg-primary text-primary-foreground hover:bg-primary/90')}
		>
			<Icon data-icon="inline-start" />
			{label}
		</Button>
	);
}

/** One pill for what the pointer does on the slide, then clear, all slides, black screen and end. */
export function PresenterTools() {
	const { laserOn, blackout, ink } = usePresentationSessionStore((state) => state.shared);
	const tool = usePresenterToolStore((state) => state.tool);
	const { withKey } = useKeyLabels();

	return (
		<div className="flex items-center gap-2">
			<div className="flex items-center gap-0.5 rounded-full border p-0.5">
				<ToolButton
					icon={Pointer}
					label="Laser"
					title={withKey('Laser', 'presenterLaser')}
					on={laserOn}
					onPress={presenterToolActions.toggleLaser}
				/>
				<ToolButton
					icon={PenLine}
					label="Pen"
					title={withKey('Pen', 'presenterPen')}
					on={tool === 'pen'}
					onPress={() => presenterToolActions.toggle('pen')}
				/>
				<ToolButton
					icon={Search}
					label="Zoom"
					title={withKey('Zoom', 'closeUp')}
					on={tool === 'zoom'}
					onPress={() => presenterToolActions.toggle('zoom')}
				/>
			</div>
			{ink.length > 0 && (
				<Button
					variant="outline"
					size="sm"
					title={withKey('Clear the drawing', 'clearInk')}
					onClick={() => presentationActions.setInk([])}
				>
					<Eraser data-icon="inline-start" />
					Clear
				</Button>
			)}
			<Button
				variant="outline"
				size="sm"
				title={withKey('All slides', 'overview')}
				onClick={presenterToolActions.toggleOverview}
			>
				<LayoutGrid data-icon="inline-start" />
				All slides
			</Button>
			<Button
				variant="outline"
				size="sm"
				aria-pressed={blackout}
				title={withKey('Black screen', 'blackScreen')}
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
