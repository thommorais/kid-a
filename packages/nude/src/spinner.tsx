import type { Styled } from './styled'

/** Announces itself as "Loading" unless `aria-hidden` says another element already does. */
const Spinner: Styled<'svg'> = ({ 'aria-hidden': hidden, ...props }) => (
	<svg
		data-slot='spinner'
		role={hidden ? undefined : 'status'}
		aria-label={hidden ? undefined : 'Loading'}
		aria-hidden={hidden}
		viewBox='0 0 24 24'
		fill='none'
		stroke='currentColor'
		strokeWidth={3}
		strokeLinecap='round'
		{...props}
	>
		<circle cx='12' cy='12' r='9' opacity={0.2} />
		<path d='M21 12a9 9 0 0 0-9-9' />
	</svg>
)

export { Spinner }
