import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { cn } from 'cn';
import { Check, Search } from 'lucide-react';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';

const Combobox = ComboboxPrimitive.Root;
const ComboboxCollection = ComboboxPrimitive.Collection;

function ComboboxContent({
	className,
	side = 'bottom',
	sideOffset = 6,
	align = 'start',
	alignOffset = 0,
	anchor,
	...props
}: ComboboxPrimitive.Popup.Props &
	Pick<
		ComboboxPrimitive.Positioner.Props,
		'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'
	>) {
	return (
		<ComboboxPrimitive.Portal>
			<ComboboxPrimitive.Positioner
				className="isolate z-50 outline-none"
				{...{ side, sideOffset, align, alignOffset, anchor }}
			>
				<ComboboxPrimitive.Popup
					data-slot="combobox-content"
					className={cn(
						'flex max-h-(--available-height) flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-2xl ring-1 ring-foreground/5 outline-none dark:ring-foreground/10',
						className,
					)}
					{...props}
				/>
			</ComboboxPrimitive.Positioner>
		</ComboboxPrimitive.Portal>
	);
}

function ComboboxSearch({ className, ...props }: ComboboxPrimitive.Input.Props) {
	return (
		<InputGroup className="w-auto">
			<ComboboxPrimitive.Input render={<InputGroupInput />} className={className} {...props} />
			<InputGroupAddon>
				<Search />
			</InputGroupAddon>
		</InputGroup>
	);
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
	return (
		<ComboboxPrimitive.List
			data-slot="combobox-list"
			className={cn('min-h-0 overflow-y-auto overscroll-contain p-1 empty:p-0', className)}
			{...props}
		/>
	);
}

function ComboboxItem({ className, children, ...props }: ComboboxPrimitive.Item.Props) {
	return (
		<ComboboxPrimitive.Item
			data-slot="combobox-item"
			className={cn(
				'relative flex cursor-default items-center gap-2.5 rounded-xl py-2 pr-3 pl-8 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground',
				className,
			)}
			{...props}
		>
			<ComboboxPrimitive.ItemIndicator
				className="absolute left-2.5"
				render={<Check className="size-4" />}
			/>
			{children}
		</ComboboxPrimitive.Item>
	);
}

function ComboboxGroup(props: ComboboxPrimitive.Group.Props) {
	return <ComboboxPrimitive.Group data-slot="combobox-group" {...props} />;
}

function ComboboxLabel({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) {
	return (
		<ComboboxPrimitive.GroupLabel
			data-slot="combobox-label"
			className={cn('px-3 pt-2.5 pb-1 text-xs text-muted-foreground', className)}
			{...props}
		/>
	);
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
	return (
		<ComboboxPrimitive.Empty
			data-slot="combobox-empty"
			className={cn(
				'flex flex-col items-center gap-2 p-6 text-center text-sm empty:hidden',
				className,
			)}
			{...props}
		/>
	);
}

export {
	Combobox,
	ComboboxCollection,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxSearch,
};
