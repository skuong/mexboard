import { Button } from '@/components/ui/button';
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';

const PLACEHOLDERS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];

export function LoadingTemplates() {
	return (
		<div
			role="status"
			aria-label="Loading templates"
			className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-x-7 gap-y-8"
		>
			{PLACEHOLDERS.map((placeholder) => (
				<Skeleton key={placeholder} className="aspect-4/3" />
			))}
		</div>
	);
}

type TemplatesUnavailableProps = { retrying: boolean; onRetry: () => void };

export function TemplatesUnavailable({ retrying, onRetry }: TemplatesUnavailableProps) {
	return (
		<Empty role="alert" className="mt-16">
			<EmptyHeader>
				<EmptyTitle>Couldn't get the templates</EmptyTitle>
				<EmptyDescription>
					They come from mexboard.com, so check your internet connection.
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<Button variant="outline" disabled={retrying} onClick={onRetry}>
					{retrying ? 'Trying again…' : 'Try again'}
				</Button>
			</EmptyContent>
		</Empty>
	);
}

export function NoTemplatesFound() {
	return (
		<Empty className="mt-10">
			<EmptyHeader>
				<EmptyTitle>No template matches that</EmptyTitle>
				<EmptyDescription>Try another word or category.</EmptyDescription>
			</EmptyHeader>
		</Empty>
	);
}
