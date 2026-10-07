import { Slot } from '@radix-ui/react-slot'
import type { ComponentPropsWithRef, JSX } from 'react'

type LinkProps = ComponentPropsWithRef<'a'> & { asChild?: boolean }

/** Pass `asChild` to render your router's link component instead of a plain anchor. */
const Link = ({ asChild, ...props }: LinkProps): JSX.Element => {
	const Component = asChild ? Slot : 'a'

	return <Component data-slot='link' {...props} />
}

export { Link }
export type { LinkProps }
