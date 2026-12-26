import { createLucideIcon } from 'lucide-react';

/** Lucide's own pin stands upright and turns into a dark blob when filled at button size. */
export const PinIcon = createLucideIcon('tilted-pin', [
	['path', { d: 'M14.8 2.8 21.2 9.2', key: 'cap' }],
	[
		'path',
		{
			d: 'M15.9 3.9 11.6 8.1C10.8 9 7.3 6.8 4.9 9.2l-.7.7 9.9 9.9.7-.7C17.2 16.7 15 13.2 15.9 12.4L20.1 8.1',
			key: 'body',
		},
	],
	['path', { d: 'M9.2 14.8 2.8 21.2', key: 'needle' }],
]);
