import {
	type EmojiPickerListCategoryHeaderProps,
	type EmojiPickerListEmojiProps,
	type EmojiPickerListRowProps,
	EmojiPicker as EmojiPickerPrimitive,
} from 'frimousse';
import { LoaderCircleIcon, SearchIcon } from 'lucide-react';
import type * as React from 'react';
import { InputGroup, InputGroupAddon } from '@/components/ui/input-group';
import { cn } from '@/lib/utils';

function EmojiPicker({
	className,
	...props
}: React.ComponentProps<typeof EmojiPickerPrimitive.Root>) {
	return (
		<EmojiPickerPrimitive.Root
			data-slot="emoji-picker"
			className={cn('isolate flex h-full w-full flex-col overflow-hidden', className)}
			{...props}
		/>
	);
}

/** The search field, styled like the other input groups. `children` go at its end. */
function EmojiPickerSearch({
	className,
	children,
	...props
}: React.ComponentProps<typeof EmojiPickerPrimitive.Search>) {
	return (
		<InputGroup data-slot="emoji-picker-search-wrapper" className={className}>
			<InputGroupAddon>
				<SearchIcon />
			</InputGroupAddon>
			<EmojiPickerPrimitive.Search
				data-slot="input-group-control"
				className="h-full min-w-0 flex-1 bg-transparent pr-3 text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
				{...props}
			/>
			{children}
		</InputGroup>
	);
}

function EmojiPickerRow({ children, ...props }: EmojiPickerListRowProps) {
	return (
		<div {...props} data-slot="emoji-picker-row" className="flex scroll-my-1">
			{children}
		</div>
	);
}

function EmojiPickerEmoji({ emoji, className, ...props }: EmojiPickerListEmojiProps) {
	return (
		<button
			{...props}
			data-slot="emoji-picker-emoji"
			className={cn(
				'flex h-11 w-[calc(100%/var(--frimousse-list-columns))] cursor-pointer items-center justify-center rounded-lg text-2xl data-active:bg-accent',
				className,
			)}
		>
			{emoji.emoji}
		</button>
	);
}

function EmojiPickerCategoryHeader({ category, ...props }: EmojiPickerListCategoryHeaderProps) {
	return (
		<div
			{...props}
			data-slot="emoji-picker-category-header"
			className="bg-background pt-3 pb-1.5 text-[11px] font-medium text-muted-foreground uppercase"
		>
			{category.label}
		</div>
	);
}

function EmojiPickerContent({
	className,
	...props
}: React.ComponentProps<typeof EmojiPickerPrimitive.Viewport>) {
	return (
		<EmojiPickerPrimitive.Viewport
			data-slot="emoji-picker-viewport"
			className={cn('relative flex-1 outline-hidden', className)}
			{...props}
		>
			<EmojiPickerPrimitive.Loading className="absolute inset-0 flex items-center justify-center text-muted-foreground">
				<LoaderCircleIcon className="size-4 animate-spin" />
			</EmojiPickerPrimitive.Loading>
			<EmojiPickerPrimitive.Empty className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
				No emoji found
			</EmojiPickerPrimitive.Empty>
			<EmojiPickerPrimitive.List
				className="pb-2 select-none"
				components={{
					Row: EmojiPickerRow,
					Emoji: EmojiPickerEmoji,
					CategoryHeader: EmojiPickerCategoryHeader,
				}}
			/>
		</EmojiPickerPrimitive.Viewport>
	);
}

/** Names the emoji under the pointer or keyboard selection. `children` go at its end. */
function EmojiPickerFooter({ className, children, ...props }: React.ComponentProps<'div'>) {
	return (
		<div
			data-slot="emoji-picker-footer"
			className={cn('flex h-9 w-full min-w-0 items-center gap-2 border-t text-sm', className)}
			{...props}
		>
			<EmojiPickerPrimitive.ActiveEmoji>
				{({ emoji }) =>
					emoji ? (
						<>
							<span className="text-lg">{emoji.emoji}</span>
							<span className="truncate">{emoji.label}</span>
						</>
					) : (
						<span className="truncate text-muted-foreground">Pick an emoji</span>
					)
				}
			</EmojiPickerPrimitive.ActiveEmoji>
			<span className="grow" />
			{children}
		</div>
	);
}

export { EmojiPicker, EmojiPickerContent, EmojiPickerFooter, EmojiPickerSearch };
