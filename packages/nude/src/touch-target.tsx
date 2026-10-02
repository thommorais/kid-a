import type { ComponentPropsWithRef } from 'react'

/** A hit-area element rendered before its children. Style it to grow the touch area without changing layout. */
const TouchTarget = ({ children, ...props }: ComponentPropsWithRef<'span'>) => (
	<>
		<span aria-hidden data-slot='touch-target' {...props} />
		{children}
	</>
)

export { TouchTarget }
