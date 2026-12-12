import { describe, expect, it } from 'vitest';
import { svgToJsx } from '@/features/icons/utils/svg-to-jsx';

describe('svgToJsx', () => {
	it('renames attributes to their React spelling', () => {
		expect(
			svgToJsx(
				'<svg class="logo" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" stroke-width="2" d="M0 0h24"/></svg>',
			),
		).toBe(
			'<svg className="logo" viewBox="0 0 24 24"><path fillRule="evenodd" clipRule="evenodd" strokeWidth="2" d="M0 0h24"/></svg>',
		);
	});

	it('keeps data and aria attributes and converts namespaced ones', () => {
		expect(
			svgToJsx(
				'<svg xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true" data-name="x"><use xlink:href="#a"/></svg>',
			),
		).toBe(
			'<svg xmlnsXlink="http://www.w3.org/1999/xlink" aria-hidden="true" data-name="x"><use xlinkHref="#a"/></svg>',
		);
	});

	it('turns inline styles into style objects', () => {
		expect(svgToJsx('<rect style="fill:#fff; stroke-width: 2px;"/>')).toBe(
			"<rect style={{ fill: '#fff', strokeWidth: '2px' }}/>",
		);
	});

	it('removes XML declarations and comments', () => {
		expect(svgToJsx('<?xml version="1.0"?>\n<!-- made by hand --><svg></svg>')).toBe('<svg></svg>');
	});

	it('wraps stylesheet text so its braces are not read as JSX', () => {
		expect(svgToJsx('<svg><style>.a{fill:red}</style></svg>')).toBe(
			'<svg><style>{`.a{fill:red}`}</style></svg>',
		);
	});

	it('leaves attribute values alone', () => {
		expect(svgToJsx('<path d="M1 2 L3-4" fill="url(#my-gradient)"/>')).toBe(
			'<path d="M1 2 L3-4" fill="url(#my-gradient)"/>',
		);
	});
});
