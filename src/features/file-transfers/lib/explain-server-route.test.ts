import { describe, expect, it } from 'vitest';
import { explainServerRoute } from './explain-server-route';

describe('explainServerRoute', () => {
	it('names the phone whose VPN is in the way', () => {
		expect(explainServerRoute('vpn-on-phone', 'Pixel', false)).toBe(
			"Going through the server, because Pixel's VPN blocks your own network.",
		);
	});

	it('points at this computer when the phone got no answer from it', () => {
		expect(explainServerRoute('no-answer', 'Pixel', false)).toBe(
			"Going through the server, because Pixel couldn't reach this computer. A VPN or firewall here may be blocking it.",
		);
	});

	it('says that the progress starts over after the connection broke off', () => {
		expect(explainServerRoute('broken-off', 'Pixel', false)).toMatch(/^Starting again/);
	});

	it('speaks of the past once the files are sent', () => {
		expect(explainServerRoute('another-network', 'Pixel', true)).toBe(
			'Went through the server, because Pixel is on another network.',
		);
	});
});
