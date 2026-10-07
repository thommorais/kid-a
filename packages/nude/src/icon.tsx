import type { ComponentPropsWithRef, JSX } from 'react'

type IconProps = ComponentPropsWithRef<'span'>

/** Wraps any svg child and hides it from assistive tech unless a label is given. */
const Icon = ({ 'aria-label': label, ...props }: IconProps): JSX.Element => (
	<span
		data-slot='icon'
		role={label ? 'img' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : true}
		{...props}
	/>
)

export { Icon }
export type { IconProps }
