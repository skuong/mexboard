import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

type SettingsSubpageHeaderProps = {
	title: string;
	backLabel: string;
	onBack: () => void;
};

export function SettingsSubpageHeader({ title, backLabel, onBack }: SettingsSubpageHeaderProps) {
	return (
		<div className="-mb-2 flex items-center gap-1">
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={backLabel}
				className="cursor-pointer text-muted-foreground"
				onClick={onBack}
			>
				<ChevronLeft className="size-5" />
			</Button>
			<h2 className="text-sm font-semibold">{title}</h2>
		</div>
	);
}
