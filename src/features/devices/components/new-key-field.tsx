import { useId } from 'react';
import { Field, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';

type NewKeyFieldProps = {
	makesNewKey: boolean;
	onChange: (makesNewKey: boolean) => void;
};

/** Whether removing a device also replaces the encryption key it holds. */
export function NewKeyField({ makesNewKey, onChange }: NewKeyFieldProps) {
	const switchId = useId();
	const hintId = useId();

	return (
		<div className="flex flex-col gap-1.5 rounded-lg border p-3">
			<Field orientation="horizontal">
				<FieldLabel htmlFor={switchId}>Make a new encryption key</FieldLabel>
				<Switch
					id={switchId}
					checked={makesNewKey}
					onCheckedChange={onChange}
					aria-describedby={hintId}
				/>
			</Field>
			<p id={hintId} className="text-xs text-muted-foreground">
				Keep this on if the device is lost, because your key may still be on it. Your other devices
				will need your approval again, and clips and files on their way to them are deleted.
			</p>
		</div>
	);
}
