import { Button } from '@/components/ui/button';
import { ComboboxEmpty } from '@/components/ui/combobox';
import { Skeleton } from '@/components/ui/skeleton';
import { useInstalledFonts } from '../hooks/use-installed-fonts';

type FontListStatusProps = { onlyKhmer: boolean; query: string };

/** What stands under the fonts, or in their place, when some or all are not there. */
export function FontListStatus({ onlyKhmer, query }: FontListStatusProps) {
	const { isPending, isFetching, isError, refetch } = useInstalledFonts();
	const lookAgain = (
		<Button variant="outline" size="sm" disabled={isFetching} onClick={() => void refetch()}>
			Look again
		</Button>
	);
	if (isPending) return <ReadingFonts />;
	if (isError) {
		return (
			<div role="alert" className="flex flex-col items-center gap-2 p-6 text-center text-sm">
				<p className="font-semibold">Mexboard couldn't read your installed fonts</p>
				{lookAgain}
			</div>
		);
	}
	return (
		<ComboboxEmpty>
			<p className="font-semibold">{emptyListTitle(query.trim(), onlyKhmer)}</p>
			<p className="text-muted-foreground">Just installed it? Mexboard can look again.</p>
			{lookAgain}
		</ComboboxEmpty>
	);
}

function emptyListTitle(query: string, onlyKhmer: boolean) {
	if (query) return `No font called “${query}”`;
	return onlyKhmer ? 'No Khmer fonts on this computer' : 'No fonts on this computer';
}

function ReadingFonts() {
	return (
		<div role="status" className="flex flex-col gap-3 p-3 pl-9">
			<span className="-ml-6 text-xs text-muted-foreground">Reading your fonts…</span>
			<Skeleton className="h-5 w-36" />
			<Skeleton className="h-5 w-48" />
			<Skeleton className="h-5 w-32" />
		</div>
	);
}
