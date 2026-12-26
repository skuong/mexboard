import { formatDistanceToNow } from 'date-fns';

export const formatTime = (date: Date): string => {
	return formatDistanceToNow(date, { addSuffix: true });
};

export const formatRelativeDate = (iso: string): string => {
	return formatDistanceToNow(new Date(iso), { addSuffix: true });
};
