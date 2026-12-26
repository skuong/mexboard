import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PresentationScreen } from '@/features/presentation/present/components/presentation-screen';

const searchSchema = z.object({
	role: z.enum(['audience', 'presenter']).catch('audience'),
});

export const Route = createFileRoute('/present')({
	validateSearch: searchSchema,
	component: RouteComponent,
});

function RouteComponent() {
	const { role } = Route.useSearch();
	return <PresentationScreen role={role} />;
}
