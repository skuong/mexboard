import { TriangleAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LibraryCardPreview } from './library-card-preview';
import { LibraryRulesCheckbox } from './library-rules-checkbox';
import { WhatGoesPublicList } from './what-goes-public-list';

/** Step 3: the deck as the library will show it, and exactly what goes public. */
export function CheckStep() {
	return (
		<div className="flex flex-col gap-4">
			<div className="grid gap-6 sm:grid-cols-2">
				<LibraryCardPreview />
				<WhatGoesPublicList />
			</div>
			<Alert>
				<TriangleAlert />
				<AlertTitle>This makes a public copy</AlertTitle>
				<AlertDescription>
					Anyone can watch it on mexboard.com, and search engines may list it. It isn't encrypted.
					Your private shares stay as they are.
				</AlertDescription>
			</Alert>
			<LibraryRulesCheckbox />
		</div>
	);
}
