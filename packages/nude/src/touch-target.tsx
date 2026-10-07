import type { Styled } from './styled'

/** A hit-area element rendered before its children. Style it to grow the touch area without changing layout. */
const TouchTarget: Styled<'span'> = ({ children, ...props }) => (
	<>
		<span aria-hidden data-slot='touch-target' {...props} />
		{children}
	</>
)

export { TouchTarget }
