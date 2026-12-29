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

const outline = {
	viewBox: '0 0 24 24',
	fill: 'none',
	stroke: 'currentColor',
	'stroke-width': '2',
	'stroke-linecap': 'round',
	'stroke-linejoin': 'round',
	'aria-hidden': 'true',
} as const

const ChevronLeft = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg {...outline} {...props}>
		<path d='m15 18-6-6 6-6' />
	</svg>
)

const ChevronRight = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg {...outline} {...props}>
		<path d='m9 18 6-6-6-6' />
	</svg>
)

const CircleCheck = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg {...outline} {...props}>
		<circle cx='12' cy='12' r='10' />
		<path d='m9 12 2 2 4-4' />
	</svg>
)

const CircleAlert = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg {...outline} {...props}>
		<circle cx='12' cy='12' r='10' />
		<path d='M12 8v4M12 16h.01' />
	</svg>
)

const TriangleAlert = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg {...outline} {...props}>
		<path d='m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3' />
		<path d='M12 9v4M12 17h.01' />
	</svg>
)

const Info = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg {...outline} {...props}>
		<circle cx='12' cy='12' r='10' />
		<path d='M12 16v-4M12 8h.01' />
	</svg>
)

export { Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, Close, Info, TriangleAlert }
