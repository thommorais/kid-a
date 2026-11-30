import type { JSX } from '@solidjs/web'

const Check = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg
		viewBox='0 0 24 24'
		fill='none'
		stroke='currentColor'
		stroke-width='2'
		stroke-linecap='round'
		stroke-linejoin='round'
		aria-hidden='true'
		{...props}
	>
		<path d='m20 6-11 11-5-5' />
	</svg>
)

const ChevronDown = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg
		viewBox='0 0 24 24'
		fill='none'
		stroke='currentColor'
		stroke-width='2'
		stroke-linecap='round'
		stroke-linejoin='round'
		aria-hidden='true'
		{...props}
	>
		<path d='m6 9 6 6 6-6' />
	</svg>
)

const Close = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg
		viewBox='0 0 24 24'
		fill='none'
		stroke='currentColor'
		stroke-width='2'
		stroke-linecap='round'
		aria-hidden='true'
		{...props}
	>
		<path d='m18 6-12 12M6 6l12 12' />
	</svg>
)

export { Check, ChevronDown, Close }
