import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';

type AudienceSwitchProps = {
	id: string;
	title: string;
	detail: string;
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
};

/** A labelled on and off setting for what people get with the deck. */
export function AudienceSwitch({
	id,
	title,
	detail,
	checked,
	onCheckedChange,
}: AudienceSwitchProps) {
	return (
		<Field orientation="horizontal">
			<FieldContent>
				<FieldLabel htmlFor={id}>{title}</FieldLabel>
				<FieldDescription>{detail}</FieldDescription>
			</FieldContent>
			<Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
		</Field>
	);
}
