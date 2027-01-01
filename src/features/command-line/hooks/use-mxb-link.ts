import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { commands, type MxbLinkStatus } from '@/bindings';
import { runCommand } from '@/lib/run-command';

const MXB_LINK_QUERY_KEY = ['mxb-link'];

type LinkChange = 'add' | 'remove';

function changeLink(change: LinkChange): Promise<MxbLinkStatus | null> {
	return runCommand(change === 'add' ? commands.addMxbLink() : commands.removeMxbLink());
}

export function useMxbLink() {
	const queryClient = useQueryClient();
	const { data: status } = useQuery({
		queryKey: MXB_LINK_QUERY_KEY,
		queryFn: () => commands.mxbLinkStatus(),
	});
	const change = useMutation({
		mutationFn: changeLink,
		onSuccess: (newStatus) => queryClient.setQueryData(MXB_LINK_QUERY_KEY, newStatus),
	});

	return {
		status,
		errorMessage: change.error?.message,
		isChanging: change.isPending,
		addLink: () => change.mutate('add'),
		removeLink: () => change.mutate('remove'),
	};
}
