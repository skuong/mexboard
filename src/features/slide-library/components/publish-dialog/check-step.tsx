import { TriangleAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { LibraryCardPreview } from './library-card-preview';
import { LibraryRulesCheckbox } from './library-rules-checkbox';
import { WhatGoesPublicList } from './what-goes-public-list';

export function CheckStep() {
	return (
		<div className="grid gap-6 sm:grid-cols-2">
			<LibraryCardPreview />
			<div className="flex flex-col gap-5">
				<WhatGoesPublicList />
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
		</div>
	);
}
